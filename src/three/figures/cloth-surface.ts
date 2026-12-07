// Cloth as one smooth surface around the body, so a garment can be cut into regions (black
// cloth, satin, gold piping) that meet edge to edge on the same surface instead of being
// stacked as layers. A surface is a radius at each height, stretched wider than deep; a
// region is the band of angles it covers at each height. Angle 0 is the front (+z), +PI/2
// the wearer's left side (+x). Meters; the figure stands on y = 0.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";

/** Radius of the cloth at each height, listed from the bottom up. */
export type Outline = [height: number, radius: number][];

export interface ClothShape {
  outline: Outline;
  /** How much wider than deep the body is below the shoulders (1 = round). */
  depthScale: number;
  /** Height above which the cloth rounds off toward the neck. */
  shoulderHeight: number;
  /** How many soft vertical folds the cloth falls in, all the way around. */
  folds: number;
}

/** How deep the folds are, as a share of the radius, at the hem; they fade out upward. */
const foldDepth = 0.035;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Linear interpolation through [key, value] pairs listed by increasing key. */
export function along(points: [number, number][], key: number): number {
  if (key <= points[0][0]) return points[0][1];
  for (let index = 1; index < points.length; index++) {
    const [toKey, toValue] = points[index];
    const [fromKey, fromValue] = points[index - 1];
    if (key <= toKey) return fromValue + ((key - fromKey) / (toKey - fromKey)) * (toValue - fromValue);
  }
  return points[points.length - 1][1];
}

/** The point of the surface at one angle and height, pushed out by `offset` meters. */
export function clothPoint(shape: ClothShape, angle: number, height: number, offset = 0): Vector3 {
  const top = shape.outline[shape.outline.length - 1][0];
  const fold = foldDepth * Math.cos(angle * shape.folds) * (1 - smooth(shape.outline[0][0], shape.shoulderHeight, height));
  const radius = along(shape.outline, height) * (1 + fold) + offset;
  const depth = 1 - (1 - shape.depthScale) * (1 - smooth(shape.shoulderHeight, top, height));
  return new Vector3(radius * Math.sin(angle), height, radius * depth * Math.cos(angle));
}

/** The outward direction of the surface at one angle and height. */
export function clothNormal(shape: ClothShape, angle: number, height: number): Vector3 {
  const step = 0.002;
  const acrossAngle = clothPoint(shape, angle + step, height).sub(clothPoint(shape, angle - step, height));
  const upward = clothPoint(shape, angle, height + step).sub(clothPoint(shape, angle, height - step));
  return acrossAngle.cross(upward).normalize();
}

export interface ClothRegion {
  from: number;
  to: number;
  /** Angles the region spans at each height. */
  angles: (height: number) => [number, number];
  offset?: number;
}

/** One region of the surface as a mesh; `side` -1 mirrors it onto the wearer's right. */
export function clothPatch(shape: ClothShape, region: ClothRegion, side: 1 | -1 = 1): BufferGeometry {
  const rows = Math.max(2, Math.ceil((region.to - region.from) / 0.03));
  const columns = 10;
  const positions: number[] = [];
  const normals: number[] = [];
  for (let row = 0; row <= rows; row++) {
    const height = region.from + ((region.to - region.from) * row) / rows;
    const [start, end] = region.angles(height);
    for (let column = 0; column <= columns; column++) {
      const angle = start + ((end - start) * column) / columns;
      const point = clothPoint(shape, angle, height, region.offset);
      const normal = clothNormal(shape, angle, height);
      positions.push(point.x * side, point.y, point.z);
      normals.push(normal.x * side, normal.y, normal.z);
    }
  }
  const indices: number[] = [];
  const corner = (row: number, column: number) => row * (columns + 1) + column;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const [a, b, c, d] = [
        corner(row, column),
        corner(row, column + 1),
        corner(row + 1, column),
        corner(row + 1, column + 1),
      ];
      // Mirroring flips the winding, so the outside stays the front face on both sides.
      if (side === 1) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

/** The same region on both sides of the body. */
export function bothSides(shape: ClothShape, region: ClothRegion): BufferGeometry[] {
  return [clothPatch(shape, region, 1), clothPatch(shape, region, -1)];
}
