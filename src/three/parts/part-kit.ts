// A small "CAD in code" kit the landmark parts are built with: place a primitive, run a strut
// between two points, raise a plan outline into a slab, and weld many pieces into one geometry
// per material, so a detailed part still draws in a handful of calls and can be shared by
// every copy of it.
// Detailed 3D landmark parts (features 11, 17, 24). Owner: landmark parts (src/three/parts).
import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Matrix4,
  Quaternion,
  Shape,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** [x, y, z] in meters in the part's own frame. */
export type Triple = [number, number, number];

/** Moves and turns a geometry into place (turn is an XYZ Euler angle in radians). */
export function placed(geometry: BufferGeometry, at: Triple, turn: Triple = [0, 0, 0]) {
  const rotation = new Quaternion().setFromEuler(new Euler(...turn));
  geometry.applyMatrix4(new Matrix4().compose(new Vector3(...at), rotation, new Vector3(1, 1, 1)));
  return geometry;
}

/** A box of the given size, centered on `at`. */
export function box(size: Triple, at: Triple, turn?: Triple): BufferGeometry {
  return placed(new BoxGeometry(...size), at, turn);
}

/** An upright cylinder (or cone when the radii differ), centered on `at`. */
export function post(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  at: Triple,
  sides = 8,
): BufferGeometry {
  return placed(new CylinderGeometry(radiusTop, radiusBottom, height, sides), at);
}

/** A round bar from one point to another, like a steel member in a truss. */
export function strut(from: Triple, to: Triple, radius: number, sides = 4): BufferGeometry {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  const geometry = new CylinderGeometry(radius, radius, start.distanceTo(end), sides, 1, true);
  const direction = end.clone().sub(start).normalize();
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction);
  const middle = start.add(end).multiplyScalar(0.5);
  geometry.applyMatrix4(new Matrix4().compose(middle, rotation, new Vector3(1, 1, 1)));
  return geometry;
}

/** Welds pieces into one geometry. Extruded shapes are not indexed, so all are unindexed. */
/** A plan outline ([x, z] points) raised into a solid slab from `bottom` up to `top`. */
export function slab(outline: [number, number][], bottom: number, top: number): BufferGeometry {
  const shape = new Shape(outline.map(([x, z]) => new Vector2(x, z)));
  const solid = new ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false });
  // The shape lies in x/y and grows along +z; turning it a quarter about x lays it on the
  // ground with the plan's second axis along z, growing downward from `top`.
  return placed(solid, [0, top, 0], [Math.PI / 2, 0, 0]);
}

export function weld(pieces: BufferGeometry[]): BufferGeometry {
  const ready = pieces.map((piece) => {
    const flat = piece.index ? piece.toNonIndexed() : piece;
    for (const name of Object.keys(flat.attributes)) {
      if (!["position", "normal", "uv"].includes(name)) flat.deleteAttribute(name);
    }
    return flat;
  });
  const welded = mergeGeometries(ready);
  if (!welded) throw new Error("Part pieces could not be welded");
  pieces.forEach((piece) => piece.dispose());
  return welded;
}

/** Welds each material's pieces, giving one geometry per material. */
export function weldByMaterial<Name extends string>(
  pieces: Record<Name, BufferGeometry[]>,
): Record<Name, BufferGeometry> {
  const entries = Object.entries(pieces) as [Name, BufferGeometry[]][];
  return Object.fromEntries(entries.map(([name, list]) => [name, weld(list)])) as Record<
    Name,
    BufferGeometry
  >;
}

/** Builds a part once and hands every later caller the same geometries. */
export function buildOnce<Part>(build: () => Part): () => Part {
  let part: Part | null = null;
  return () => {
    part ??= build();
    return part;
  };
}
