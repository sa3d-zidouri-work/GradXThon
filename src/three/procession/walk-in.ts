// Your walk into the stadium before the program, for the walk-with-me ride: out of the tunnel
// of your arrival gate onto the field, across the open field beside the chairs and along the
// aisle to your chair: your way out (way-to-line.ts) walked backwards. The organizers'
// arrival plan names the gate; the route's last stretch, traced from their route photo,
// is the way between that gate and the field, so it is walked backwards too. The tunnel
// through the stands is not drawn, so the walk starts on the field just inside the stands.
// Plain math, no 3D objects. Feature 15. Owner: stream 6 (procession and figures).
import type { GroundPoint } from "@/contracts/data-files";
import { halfStraight, stands } from "@/three/stadium/stadium-shape";

/** The walk starts this far inside the stands' front wall, so the camera behind you is clear of it. */
export const clearOfStands = 4.5;

/** Distance from the stadium's center line, as the oval of the stands measures it. */
export function ovalRadius([x, z]: GroundPoint): number {
  return Math.hypot(x - Math.max(-halfStraight, Math.min(halfStraight, x)), z);
}

/** Where a straight walk from `outside` to `inside` comes within `radius` of the center. */
function crossing(outside: GroundPoint, inside: GroundPoint, radius: number): GroundPoint {
  let [low, high] = [0, 1];
  for (let step = 0; step < 30; step++) {
    const middle = (low + high) / 2;
    const point: GroundPoint = [
      outside[0] + (inside[0] - outside[0]) * middle,
      outside[1] + (inside[1] - outside[1]) * middle,
    ];
    if (ovalRadius(point) > radius) low = middle;
    else high = middle;
  }
  return [outside[0] + (inside[0] - outside[0]) * high, outside[1] + (inside[1] - outside[1]) * high];
}

/**
 * The walk in, or null when the route does not end at your arrival gate (no traced way in).
 * `route` ends at the gate; `toLine` is your way out, chair first; past `openFieldX` there are
 * no chairs.
 */
export function buildWalkIn(
  route: GroundPoint[],
  gate: GroundPoint,
  toLine: GroundPoint[],
  openFieldX: number,
): GroundPoint[] | null {
  const end = route[route.length - 1];
  if (Math.hypot(end[0] - gate[0], end[1] - gate[1]) > 1) return null;
  const startRadius = stands.frontRadius - clearOfStands;
  const backwards = [...route].reverse();
  const firstInside = backwards.findIndex((point) => ovalRadius(point) <= startRadius);
  if (firstInside <= 0) return null;
  const onField: GroundPoint[] = [crossing(backwards[firstInside - 1], backwards[firstInside], startRadius)];
  for (const point of backwards.slice(firstInside)) {
    if (point[0] < openFieldX) break;
    onField.push(point);
  }
  // Your way out without its last point (the line-up point), backwards: aisle, legroom, chair.
  return [...onField, ...toLine.slice(0, -1).reverse()];
}
