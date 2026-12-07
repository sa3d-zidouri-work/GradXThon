// Places on the ground the ceremony-night chapters frame: the field's corners and the gate
// nearest a chair, for visitors whose record does not name a gate.
// Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";

export function fieldCorners(data: JourneyData): GroundPoint[] {
  const { length, width } = data.seating.field;
  return [
    [-length / 2, -width / 2],
    [length / 2, width / 2],
  ];
}

export function nearestGate(data: JourneyData, [x, z]: GroundPoint): number | undefined {
  const gates = data.seating.gates;
  const distance = (gate: (typeof gates)[number]) =>
    Math.hypot(gate.position[0] - x, gate.position[1] - z);
  return [...gates].sort((a, b) => distance(a) - distance(b))[0]?.id;
}
