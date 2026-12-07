// The night film's route as a strip on the ground, for the 3D film: every point of a path gets
// two corners, one each side of the line, with how far along the path they sit. A shader then
// widens the strip to a steady width on screen and reveals it meter by meter as the graduate
// walks. Corners are mitred, so the strip keeps its width round a bend.
// Plain TypeScript, unit tested. Part of "your night in a minute" in 3D. Owner: stream 4.
import type { GroundPoint } from "@/contracts/data-files";

export interface RouteStrip {
  /** The point on the line under each corner, as x, y, z (y is 0, on the ground). */
  centers: Float32Array;
  /** Which way and how far each corner sits off the line, as x, z (1 is half the width). */
  sides: Float32Array;
  /** Meters along the path at each corner. */
  along: Float32Array;
  /** 1 on one edge, -1 on the other, so a shader can soften the strip toward its edges. */
  across: Float32Array;
  /** Two triangles for each step of the path. */
  indices: number[];
  /** The path's whole length in meters. */
  length: number;
}

/** A sharp bend would throw a corner far out; the mitre stops at this many half widths. */
const longestMiter = 2.5;

type Direction = [number, number];

function directionBetween(from: GroundPoint, to: GroundPoint): Direction | null {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dz);
  return length === 0 ? null : [dx / length, dz / length];
}

/** The side offset at a point: the normal of the line there, stretched to keep the width. */
function sideAt(before: Direction | null, after: Direction | null): Direction {
  const normalOf = ([dx, dz]: Direction): Direction => [-dz, dx];
  const first = normalOf(before ?? after ?? [1, 0]);
  const second = normalOf(after ?? before ?? [1, 0]);
  const [sumX, sumZ] = [first[0] + second[0], first[1] + second[1]];
  const sumLength = Math.hypot(sumX, sumZ);
  if (sumLength < 1e-6) return first;
  const miter: Direction = [sumX / sumLength, sumZ / sumLength];
  const stretch = 1 / Math.max(miter[0] * first[0] + miter[1] * first[1], 1 / longestMiter);
  return [miter[0] * stretch, miter[1] * stretch];
}

export function routeStrip(path: GroundPoint[]): RouteStrip {
  const count = path.length;
  const centers = new Float32Array(count * 6);
  const sides = new Float32Array(count * 4);
  const along = new Float32Array(count * 2);
  const across = new Float32Array(count * 2);
  const indices: number[] = [];
  let walked = 0;
  path.forEach((point, index) => {
    const previous = path[index - 1];
    const next = path[index + 1];
    if (previous) walked += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    const before = previous ? directionBetween(previous, point) : null;
    const after = next ? directionBetween(point, next) : null;
    const [sideX, sideZ] = sideAt(before, after);
    centers.set([point[0], 0, point[1], point[0], 0, point[1]], index * 6);
    sides.set([sideX, sideZ, -sideX, -sideZ], index * 4);
    along.set([walked, walked], index * 2);
    across.set([1, -1], index * 2);
    if (index > 0) {
      const corner = index * 2;
      indices.push(corner - 2, corner, corner - 1, corner - 1, corner, corner + 1);
    }
  });
  return { centers, sides, along, across, indices, length: walked };
}
