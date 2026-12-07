// Paths as tracks that things move along: a walker, a bus or the graduate's own route. The
// distances are measured once, so placing thousands of movers each frame stays cheap.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive" (built on
// features 16, 18 to 24). Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";

export interface PathTrack {
  points: GroundPoint[];
  /** Meters from the start of the track to each of its points. */
  marks: number[];
  length: number;
}

/** Where a mover stands: ground position and the way it faces (0 faces +z, like figures). */
export interface TrackSpot {
  x: number;
  z: number;
  heading: number;
}

export function newSpot(): TrackSpot {
  return { x: 0, z: 0, heading: 0 };
}

export function makeTrack(points: GroundPoint[]): PathTrack {
  const marks = [0];
  for (let index = 1; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]];
    marks.push(marks[index - 1] + Math.hypot(to[0] - from[0], to[1] - from[1]));
  }
  return { points, marks, length: marks.at(-1) ?? 0 };
}

/** Writes the spot `distance` meters along the track into `spot` (clamped to the track). */
export function placeOnTrack(track: PathTrack, distance: number, spot: TrackSpot): TrackSpot {
  const { points, marks, length } = track;
  if (points.length < 2 || length === 0) {
    [spot.x, spot.z] = points[0] ?? [0, 0];
    return spot;
  }
  const along = Math.min(Math.max(distance, 0), length);
  let [low, high] = [0, marks.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (marks[middle] <= along) low = middle;
    else high = middle;
  }
  const [from, to] = [points[low], points[high]];
  const step = marks[high] - marks[low];
  const share = step === 0 ? 0 : (along - marks[low]) / step;
  spot.x = from[0] + (to[0] - from[0]) * share;
  spot.z = from[1] + (to[1] - from[1]) * share;
  spot.heading = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return spot;
}

/** Moves a spot sideways from its heading, so a stream of movers has some width. */
export function stepAside(spot: TrackSpot, meters: number): TrackSpot {
  spot.x += Math.cos(spot.heading) * meters;
  spot.z -= Math.sin(spot.heading) * meters;
  return spot;
}

/** The middle of a polygon's bounding box: where a lot's or a building's name goes. */
export function middleOf(points: GroundPoint[]): GroundPoint {
  const xs = points.map((point) => point[0]);
  const zs = points.map((point) => point[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
}

/** True when the point lies inside the outline (ray casting). */
export function isInsideOutline([x, z]: GroundPoint, outline: GroundPoint[]): boolean {
  let inside = false;
  for (let index = 0, previous = outline.length - 1; index < outline.length; previous = index++) {
    const [ax, az] = outline[index];
    const [bx, bz] = outline[previous];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

/** A spread of numbers in [0, 1) that looks random but is the same on every visit. */
export function evenScatter(index: number): number {
  return (index * 0.6180339887498949) % 1;
}
