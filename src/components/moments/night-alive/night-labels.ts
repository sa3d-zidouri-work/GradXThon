// The Arabic name tags of the living night, all read from the data: from high up, the
// stadium, the bus points and the graduate's own lot; close to the stadium, its gates (the
// graduate's own in gold) and the meeting plazas. Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 16, 18, 22). Owner: stream 4 (moments).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { nightAliveText as text } from "./night-alive-text";
import { isInsideOutline, middleOf } from "./path-track";

export interface NightLabel {
  id: string;
  text: string;
  /** Where the tag floats: ground point and height in meters. */
  at: [number, number, number];
  isYours: boolean;
  /** "far" tags show over the campus, "near" tags around the stadium. */
  range: "far" | "near";
}

/** A lot's tag appears once this share of it is full, so the empty early night stays calm. */
const lotTagFrom = 0.02;

const floating = ([x, z]: GroundPoint, height: number): [number, number, number] => [x, height, z];

/**
 * `fills` gives each lot's fill share: the lot tags show it. Tagged lots are the graduate's
 * own, always, and the first lot of each parking category's fill order once cars arrive.
 */
export function nightLabels(
  data: JourneyData,
  yourLotId: string | null,
  yourGateId: number | null,
  fills: Map<string, number>,
): NightLabel[] {
  const labels: NightLabel[] = [];
  const stadium = data.campus.buildings.find((building) =>
    isInsideOutline([0, 0], building.footprint),
  );
  if (stadium) {
    labels.push({
      id: "stadium",
      text: stadium.name,
      at: floating([0, 0], 60),
      isYours: false,
      range: "far",
    });
  }
  const firstLots = data.parking.categories.map((category) => category.fillOrder[0]);
  for (const lot of data.parking.lots) {
    const isYours = lot.id === yourLotId;
    const fill = fills.get(lot.id) ?? 0;
    const isFilling = firstLots.includes(lot.id) && fill >= lotTagFrom;
    if (lot.polygon.length < 3 || !(isYours || isFilling)) continue;
    const at = floating(middleOf(lot.polygon), 25);
    labels.push({ id: `lot-${lot.id}`, text: text.lotFill(lot.name, fill), at, isYours, range: "far" });
  }
  const dropOffs = new Map(
    data.busLines.lines
      .flatMap((line) => line.stops.slice(-1))
      .map((stop) => [stop.name, stop.position]),
  );
  for (const [name, position] of dropOffs) {
    for (const range of ["far", "near"] as const) {
      labels.push({
        id: `${range}-${name}`,
        text: name,
        at: floating(position, 14),
        isYours: false,
        range,
      });
    }
  }
  for (const gate of data.seating.gates) {
    const name = data.meta.gates.find((each) => each.id === gate.id)?.name;
    if (!name) continue;
    const isYours = gate.id === yourGateId;
    labels.push({
      id: `gate-${gate.id}`,
      text: name,
      at: floating(gate.position, 24),
      isYours,
      range: "near",
    });
  }
  for (const plan of data.campus.exitPlans) {
    const { name, position } = plan.meetingPoint;
    labels.push({
      id: `meet-${name}`,
      text: name,
      at: floating(position, 10),
      isYours: false,
      range: "near",
    });
  }
  return labels;
}
