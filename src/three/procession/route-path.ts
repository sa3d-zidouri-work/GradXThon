// Walkable paths: a line of ground points with its total length and the point and heading
// at any distance along it. The procession route from data/procession.json is one, and also
// knows where the stage crossing falls on it; each graduate's way from the chair to the
// line-up point is another (way-to-line.ts).
// Feature 10. Owner: stream 6 (procession and figures).
import type { GroundPoint } from "@/contracts/data-files";
import { headingToward } from "@/three/figures/figure-pose";

export interface RoutePoint {
  x: number;
  z: number;
  /** Direction of travel; 0 faces +z. */
  heading: number;
}

export interface WalkPath {
  points: GroundPoint[];
  start: GroundPoint;
  end: GroundPoint;
  length: number;
  pointAt(distance: number): RoutePoint;
}

export interface RoutePath extends WalkPath {
  /** Distance from the start to the point of the route closest to the stage crossing. */
  stageDistance: number;
}

interface Segment {
  from: GroundPoint;
  to: GroundPoint;
  startsAt: number;
  length: number;
  heading: number;
}

function toSegments(points: GroundPoint[]): Segment[] {
  const segments: Segment[] = [];
  let walked = 0;
  for (let index = 1; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (length === 0) continue;
    segments.push({ from, to, startsAt: walked, length, heading: headingToward(...from, ...to) });
    walked += length;
  }
  return segments;
}

/** Distance along the path of the point closest to `target`. */
function closestDistance(segments: Segment[], target: GroundPoint): number {
  let best = { gap: Infinity, distance: 0 };
  for (const segment of segments) {
    const [dx, dz] = [segment.to[0] - segment.from[0], segment.to[1] - segment.from[1]];
    const along =
      ((target[0] - segment.from[0]) * dx + (target[1] - segment.from[1]) * dz) /
      (segment.length * segment.length);
    const share = Math.min(1, Math.max(0, along));
    const gap = Math.hypot(
      segment.from[0] + dx * share - target[0],
      segment.from[1] + dz * share - target[1],
    );
    if (gap < best.gap) best = { gap, distance: segment.startsAt + share * segment.length };
  }
  return best.distance;
}

export function createWalkPath(points: GroundPoint[]): WalkPath {
  const segments = toSegments(points);
  if (segments.length === 0) throw new Error("A walk needs two different points.");
  const last = segments[segments.length - 1];
  const length = last.startsAt + last.length;

  const pointAt = (distance: number): RoutePoint => {
    const clamped = Math.min(length, Math.max(0, distance));
    const segment =
      segments.find((candidate) => clamped <= candidate.startsAt + candidate.length) ?? last;
    const share = (clamped - segment.startsAt) / segment.length;
    return {
      x: segment.from[0] + (segment.to[0] - segment.from[0]) * share,
      z: segment.from[1] + (segment.to[1] - segment.from[1]) * share,
      heading: segment.heading,
    };
  };

  return { points, start: segments[0].from, end: last.to, length, pointAt };
}

export function createRoutePath(points: GroundPoint[], stageCrossing: GroundPoint): RoutePath {
  return {
    ...createWalkPath(points),
    stageDistance: closestDistance(toSegments(points), stageCrossing),
  };
}
