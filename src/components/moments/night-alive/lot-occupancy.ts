// How full each parking lot is through the night, and where its cars stand. Lots fill by
// the lot fill estimate (stream 7: the crowd curve, each category's capacity and fill
// order) and empty as families board their buses home after the photo stop. The parking
// spaces are laid out in rows inside each lot's outline from parking.json.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive" (feature 21).
// Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { estimateAllLotFills } from "@/components/exit/lot-fill";
import type { ArrivalCurve } from "./arrival-curve";
import { minute, nightRates } from "./night-rates";
import { isInsideOutline, type TrackSpot } from "./path-track";

type Lot = JourneyData["parking"]["lots"][number];

/** Parking spaces in rows along the lot's longest side, filled row by row. */
export function parkingSpaces(lot: Lot): TrackSpot[] {
  const outline = lot.polygon;
  if (outline.length < 3) return [];
  let [longest, heading] = [0, 0];
  outline.forEach((point, index) => {
    const next = outline[(index + 1) % outline.length];
    const length = Math.hypot(next[0] - point[0], next[1] - point[1]);
    if (length > longest)
      [longest, heading] = [length, Math.atan2(next[0] - point[0], next[1] - point[1])];
  });
  // Rows run along the longest side; cars stand across it.
  const along: GroundPoint = [Math.sin(heading), Math.cos(heading)];
  const across: GroundPoint = [Math.cos(heading), -Math.sin(heading)];
  const project = (point: GroundPoint, axis: GroundPoint) =>
    point[0] * axis[0] + point[1] * axis[1];
  const span = (axis: GroundPoint) => {
    const values = outline.map((point) => project(point, axis));
    return [Math.min(...values), Math.max(...values)];
  };
  const [alongFrom, alongTo] = span(along);
  const [acrossFrom, acrossTo] = span(across);
  const { across: width, along: depth } = nightRates.carSpace;
  const spaces: TrackSpot[] = [];
  for (let row = acrossFrom + depth / 2; row < acrossTo; row += depth) {
    for (let place = alongFrom + width / 2; place < alongTo; place += width) {
      const point: GroundPoint = [
        along[0] * place + across[0] * row,
        along[1] * place + across[1] * row,
      ];
      if (isInsideOutline(point, outline)) {
        spaces.push({ x: point[0], z: point[1], heading: heading + Math.PI / 2 });
      }
    }
  }
  return spaces;
}

export interface LotOccupancy {
  /** Share of each lot's spaces taken (0 to 1), by lot id. */
  fillsAt(moment: number): Map<string, number>;
  /** Cars on all the lots together. */
  carsAt(moment: number): number;
}

/**
 * Arrivals are over when the ceremony starts, so lots keep their fill from then on until
 * families leave; `homeShare` says what share of them has driven away by a moment.
 */
export function createLotOccupancy(
  data: JourneyData,
  curve: ArrivalCurve,
  homeShare: (moment: number) => number,
): LotOccupancy {
  const byMinute = new Map<number, Map<string, number | null>>();
  const arrivalFills = (moment: number) => {
    const key = Math.floor(Math.min(moment, data.meta.ceremonyStartsAt) / minute);
    let fills = byMinute.get(key);
    if (!fills) {
      fills = estimateAllLotFills(data, key * minute);
      byMinute.set(key, fills);
    }
    return fills;
  };
  const arrived = (moment: number) => curve.shareBy(Math.min(moment, data.meta.ceremonyStartsAt));

  return {
    fillsAt(moment) {
      const staying = 1 - homeShare(moment);
      const fills = new Map<string, number>();
      for (const [lotId, share] of arrivalFills(moment)) {
        // A lot whose capacity nobody knows fills with the crowd curve (an estimate).
        fills.set(lotId, (share ?? arrived(moment)) * staying);
      }
      return fills;
    },
    carsAt(moment) {
      return Math.round(data.crowd.cars * arrived(moment) * (1 - homeShare(moment)));
    },
  };
}
