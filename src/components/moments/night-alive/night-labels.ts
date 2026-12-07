// The Arabic name tags of the living night, all read from the data: from high up, the
// stadium, the bus points and the graduate's own lot; close to the stadium, its gates (the
// graduate's own in gold) and the meeting plazas. Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 16, 18, 22). Owner: stream 4 (moments).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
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

const floating = ([x, z]: GroundPoint, height: number): [number, number, number] => [x, height, z];

export function nightLabels(
  data: JourneyData,
  yourLotId: string | null,
  yourGateId: number | null,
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
  const yourLot = data.parking.lots.find((lot) => lot.id === yourLotId);
  if (yourLot && yourLot.polygon.length >= 3) {
    const at = floating(middleOf(yourLot.polygon), 25);
    labels.push({ id: `lot-${yourLot.id}`, text: yourLot.name, at, isYours: true, range: "far" });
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
