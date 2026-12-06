// Turns the stadium oval into three.js shapes: a flat filled oval (laid on the ground) and an
// outline loop, for the track, apron, plaza and fence. Feature 11.
// Owner: stream 5 (3D stadium and world).
import { BufferGeometry, Float32BufferAttribute, Shape, Vector2 } from "three";
import { ovalOutline } from "./oval-path";
import { halfStraight } from "./stadium-shape";

/** The oval as a flat shape; shape y is ground -z once the mesh is turned to lie flat. */
export function ovalShape(radius: number): Shape {
  const outline = ovalOutline(halfStraight, radius, 48);
  return new Shape(outline.map(([x, z]) => new Vector2(x, -z)));
}

/** The oval as a closed line on the ground, for a lineLoop. */
export function ovalLine(radius: number): BufferGeometry {
  const points = ovalOutline(halfStraight, radius, 48).flatMap(([x, z]) => [x, 0, z]);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return geometry;
}

/** Rotation that lays a flat shape on the ground. */
export const layFlat: [number, number, number] = [-Math.PI / 2, 0, 0];
