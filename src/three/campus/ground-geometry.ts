// Turns flat map data ([x, z] points in meters) into three.js shapes: lot and building
// outlines and road and bus-line ribbons. The plain point math lives in ground-points.ts, so
// 2D screens can use it without loading three.js. Feature 16. Owner: stream 7 (campus, buses and exit).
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
