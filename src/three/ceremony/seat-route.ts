// The graduate's walk on ceremony night, drawn as one gold line: from their stadium gate to
// the students' path ring around the seats, along the ring the short way round, then down the
// aisle to their chair. Plain math over data/procession.json and data/seating-layout.json.
// Feature 11 (your way to your seat). Owner: stream 5 (3D stadium and world).
import type { GroundPoint } from "@/contracts/data-files";

/** The students' path ring around the seat blocks, as a rectangle on the ground. */
export interface Ring {
  west: number;
  east: number;
  north: number;
  south: number;
}

/**
 * The ring from the procession route: its far east side, its north and south sides, and its
 * west side (the route's points that are not the detour over the stage).
 */
export function ringFromRoute(route: GroundPoint[]): Ring {
  const xs = route.map(([x]) => x);
  const zs = route.map(([, z]) => z);
  const north = Math.min(...zs);
  const south = Math.max(...zs);
  const corners = route.filter(([, z]) => z === north || z === south).map(([x]) => x);
  return { west: Math.min(...corners), east: Math.max(...xs), north, south };
}

/** Distance around the ring, counter-clockwise from the north-east corner. */
function ringPerimeter(ring: Ring) {
  return 2 * (ring.east - ring.west) + 2 * (ring.south - ring.north);
}

/** The ring's corners in order of walking, each with how far along the ring it lies. */
function ringCorners(ring: Ring): { at: number; point: GroundPoint }[] {
  const width = ring.east - ring.west;
  const depth = ring.south - ring.north;
  return [
    { at: 0, point: [ring.east, ring.north] },
    { at: width, point: [ring.west, ring.north] },
    { at: width + depth, point: [ring.west, ring.south] },
    { at: 2 * width + depth, point: [ring.east, ring.south] },
  ];
}

/** The closest point on the ring to a point, and how far along the ring it is. */
export function nearestOnRing(ring: Ring, [x, z]: GroundPoint): { at: number; point: GroundPoint } {
  const width = ring.east - ring.west;
  const depth = ring.south - ring.north;
  const cx = Math.min(ring.east, Math.max(ring.west, x));
  const cz = Math.min(ring.south, Math.max(ring.north, z));
  const sides = [
    { gap: Math.abs(z - ring.north), point: [cx, ring.north], at: ring.east - cx },
    { gap: Math.abs(x - ring.west), point: [ring.west, cz], at: width + (cz - ring.north) },
    {
      gap: Math.abs(z - ring.south),
      point: [cx, ring.south],
      at: width + depth + (cx - ring.west),
    },
    {
      gap: Math.abs(x - ring.east),
      point: [ring.east, cz],
      at: 2 * width + depth + (ring.south - cz),
    },
  ];
  const best = sides.reduce((a, b) => (b.gap < a.gap ? b : a));
  return { at: best.at, point: best.point as GroundPoint };
}

/** The ring's corners passed walking from one place on it to another, the short way. */
function cornersBetween(ring: Ring, from: number, to: number): GroundPoint[] {
  const total = ringPerimeter(ring);
  const forward = (to - from + total) % total;
  const goesForward = forward <= total / 2;
  const span = goesForward ? forward : total - forward;
  const passed = ringCorners(ring)
    .map((corner) => ({
      point: corner.point,
      walked: goesForward ? (corner.at - from + total) % total : (from - corner.at + total) % total,
    }))
    .filter((corner) => corner.walked > 0 && corner.walked < span);
  return passed.sort((a, b) => a.walked - b.walked).map((corner) => corner.point);
}

/** Gate, onto the ring, round it, and down the aisle to the chair. */
export function routeToSeat(ring: Ring, gate: GroundPoint, seat: GroundPoint): GroundPoint[] {
  const entry = nearestOnRing(ring, gate);
  const aisle = nearestOnRing(ring, seat);
  return dedupe([
    gate,
    entry.point,
    ...cornersBetween(ring, entry.at, aisle.at),
    aisle.point,
    seat,
  ]);
}

export function pathLength(points: GroundPoint[]): number {
  let length = 0;
  for (let index = 1; index < points.length; index += 1) {
    const [a, b] = [points[index - 1], points[index]];
    length += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return length;
}

function dedupe(points: GroundPoint[]): GroundPoint[] {
  return points.filter((point, index) => {
    const previous = points[index - 1];
    return !previous || Math.hypot(point[0] - previous[0], point[1] - previous[1]) > 0.01;
  });
}
