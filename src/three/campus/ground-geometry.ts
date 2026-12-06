// Turns flat map data ([x, z] points in meters) into three.js shapes: lot and building
// outlines, road and bus-line ribbons, and points along a path for moving buses.
// Feature 16. Owner: stream 7 (campus, buses and exit).
import { BufferGeometry, Float32BufferAttribute, Shape, Vector2 } from "three";
import type { GroundPoint } from "@/contracts/data-files";

/** A shape for ShapeGeometry or ExtrudeGeometry; rotate it -90° on x to lay it on the ground. */
export function groundShape(outline: GroundPoint[]): Shape {
  return new Shape(outline.map(([x, z]) => new Vector2(x, -z)));
}

/** A flat strip of the given width that follows the path, lying on the ground. */
export function ribbonGeometry(path: GroundPoint[], width: number): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  path.forEach(([x, z], index) => {
    const [nextX, nextZ] = path[Math.min(index + 1, path.length - 1)];
    const [prevX, prevZ] = path[Math.max(index - 1, 0)];
    const length = Math.hypot(nextX - prevX, nextZ - prevZ) || 1;
    const sideX = (-(nextZ - prevZ) / length) * (width / 2);
    const sideZ = ((nextX - prevX) / length) * (width / 2);
    positions.push(x + sideX, 0, z + sideZ, x - sideX, 0, z - sideZ);
    if (index > 0) {
      const at = index * 2;
      indices.push(at - 2, at, at - 1, at - 1, at, at + 1);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function pathLength(path: GroundPoint[]): number {
  return path.reduce((total, point, index) => {
    if (index === 0) return 0;
    const [prevX, prevZ] = path[index - 1];
    return total + Math.hypot(point[0] - prevX, point[1] - prevZ);
  }, 0);
}

/** The point at a distance along the path, and the heading (radians around y) there. */
export function pointAlongPath(
  path: GroundPoint[],
  distance: number,
): { point: GroundPoint; heading: number } {
  let left = distance;
  for (let index = 1; index < path.length; index++) {
    const [fromX, fromZ] = path[index - 1];
    const [toX, toZ] = path[index];
    const step = Math.hypot(toX - fromX, toZ - fromZ);
    const heading = Math.atan2(-(toZ - fromZ), toX - fromX);
    if (left <= step || index === path.length - 1) {
      const t = step === 0 ? 0 : Math.min(left / step, 1);
      return { point: [fromX + (toX - fromX) * t, fromZ + (toZ - fromZ) * t], heading };
    }
    left -= step;
  }
  return { point: path[0] ?? [0, 0], heading: 0 };
}

export function centerOf(points: GroundPoint[]): GroundPoint {
  const xs = points.map((point) => point[0]);
  const zs = points.map((point) => point[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
}

/** True when the point lies inside the outline (ray casting). */
export function isInside([x, z]: GroundPoint, outline: GroundPoint[]): boolean {
  let inside = false;
  for (let index = 0, prev = outline.length - 1; index < outline.length; prev = index++) {
    const [ax, az] = outline[index];
    const [bx, bz] = outline[prev];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

/** Cuts a path into pieces about pieceLength long, each a list of points, so a camera can
 *  follow a long route one piece at a time instead of backing away until it is a thread. */
export function pathPieces(path: GroundPoint[], pieceLength: number): GroundPoint[][] {
  const length = pathLength(path);
  const pieces = Math.max(1, Math.round(length / pieceLength));
  return Array.from({ length: pieces }, (_, piece) => {
    const samples = 6;
    return Array.from({ length: samples + 1 }, (_, sample) => {
      const share = (piece + sample / samples) / pieces;
      return pointAlongPath(path, share * length).point;
    });
  });
}
