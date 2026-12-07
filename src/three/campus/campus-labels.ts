// The name tags on the 3D campus: every parking lot, the stops of your bus line and the
// station's own pins, each with the height it floats at above the ground.
// Features 16, 21, 24. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { lotLabel } from "@/components/exit/lot-label";
import type { CampusView } from "./campus-view";
import { centerOf } from "./ground-geometry";

export interface CampusLabel {
  id: string;
  at: GroundPoint;
  /** Meters above the ground. */
  height: number;
  text: string;
  /** The graduate's own place: gold and larger. */
  isYours: boolean;
}

/** Lot names sit low, stop names just above the stop pins, place names above the gold pins. */
const lotHeight = 8;
const stopHeight = 12;
const pinHeight = 28;

export function getCampusLabels(data: JourneyData, view: CampusView): CampusLabel[] {
  const lots = data.parking.lots
    .filter((lot) => lot.polygon.length >= 3)
    .map((lot) => {
      const isYours = lot.id === view.yourLotId;
      return {
        id: `lot-${lot.id}`,
        at: centerOf(lot.polygon),
        height: lotHeight,
        text: isYours ? lot.name : lotLabel(data, lot.id),
        isYours,
      };
    });
  const yourLine = data.busLines.lines.find((line) => line.id === view.yourLineId);
  const stops = (yourLine?.stops ?? []).map((stop) => ({
    id: `stop-${stop.id}`,
    at: stop.position,
    height: stopHeight,
    text: stop.name,
    isYours: true,
  }));
  const pins = view.pins.map((pin) => ({
    id: `pin-${pin.name}`,
    at: pin.at,
    height: pinHeight,
    text: pin.name,
    isYours: true,
  }));
  return [...lots, ...stops, ...pins];
}
