// Walking around the stadium instead of through it: the stadium building from campus.json
// (the one that holds the field center) becomes an oval, and a walk whose straight line would
// cross it follows the oval's edge instead. Guests use it between the bus points, the gates
// and the meeting plazas. Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 18, 22, 23). Owner: stream 4 (moments).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { isInsideOutline } from "./path-track";

export interface StadiumRing {
  center: GroundPoint;
  /** Half the oval's size along x and z, with a walking margin outside the walls. */
  radiusX: number;
  radiusZ: number;
}

/** Meters between the stadium wall and the walkway around it (an estimate). */
const walkwayMargin = 10;
/** One point every this many degrees along the oval. */
const arcStepDeg = 12;

export function stadiumRing(data: JourneyData): StadiumRing {
  const building = data.campus.buildings.find(
    (candidate) => candidate.footprint.length >= 3 && isInsideOutline([0, 0], candidate.footprint),
  );
  const outline = building?.footprint ?? [
    [-data.seating.field.length, -data.seating.field.width],
    [data.seating.field.length, data.seating.field.width],
  ];
  const xs = outline.map((point) => point[0]);
  const zs = outline.map((point) => point[1]);
  return {
    center: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2],
    radiusX: (Math.max(...xs) - Math.min(...xs)) / 2 + walkwayMargin,
    radiusZ: (Math.max(...zs) - Math.min(...zs)) / 2 + walkwayMargin,
  };
}

/** The point on the oval at this angle (radians, measured in the oval's own unit circle). */
function ringPoint(ring: StadiumRing, angle: number): GroundPoint {
  return [
    ring.center[0] + Math.cos(angle) * ring.radiusX,
    ring.center[1] + Math.sin(angle) * ring.radiusZ,
  ];
}

function angleOf(ring: StadiumRing, [x, z]: GroundPoint): number {
  return Math.atan2((z - ring.center[1]) / ring.radiusZ, (x - ring.center[0]) / ring.radiusX);
}

/** True when the straight line between two points passes through the stadium itself. */
function crossesStadium(ring: StadiumRing, from: GroundPoint, to: GroundPoint): boolean {
  // In the oval's unit circle; the walls sit a margin inside the walkway.
  const inner = (point: GroundPoint): GroundPoint => [
    (point[0] - ring.center[0]) / (ring.radiusX - walkwayMargin * 1.5),
    (point[1] - ring.center[1]) / (ring.radiusZ - walkwayMargin * 1.5),
  ];
  const [a, b] = [inner(from), inner(to)];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const lengthSquared = dx * dx + dz * dz;
  const share =
    lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, -(a[0] * dx + a[1] * dz) / lengthSquared));
  return Math.hypot(a[0] + dx * share, a[1] + dz * share) < 1;
}

/** A walk from one point to another that goes around the stadium when it has to. */
export function walkAround(ring: StadiumRing, from: GroundPoint, to: GroundPoint): GroundPoint[] {
  if (!crossesStadium(ring, from, to)) return [from, to];
  const start = angleOf(ring, from);
  let turn = angleOf(ring, to) - start;
  if (turn > Math.PI) turn -= Math.PI * 2;
  if (turn < -Math.PI) turn += Math.PI * 2;
  const steps = Math.max(1, Math.ceil(Math.abs(turn) / ((arcStepDeg * Math.PI) / 180)));
  const arc = Array.from({ length: steps + 1 }, (_, step) =>
    ringPoint(ring, start + (turn * step) / steps),
  );
  return [from, ...arc, to];
}
