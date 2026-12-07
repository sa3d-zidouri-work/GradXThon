// Small parts shared by both figures: the head and face, the head cloth (ghutra or hijab),
// the gold octagon crest set on the cloth, cords, hands and shoes. Meters; the figure stands
// on y = 0 and faces +z; the wearer's right is -x.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import {
  type BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  Quaternion,
  SphereGeometry,
  Vector3,
  BoxGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type ClothShape, clothNormal, clothPoint } from "./cloth-surface";

type Triple = [number, number, number];
const fullTurn = Math.PI * 2;

/** Merges parts into one geometry, keeping only what the figures use (position, normal). */
export function merged(parts: BufferGeometry[]): BufferGeometry {
  for (const part of parts) part.deleteAttribute("uv");
  return mergeGeometries(parts);
}

export function placed(geometry: BufferGeometry, at: Triple, turn: Triple = [0, 0, 0]): BufferGeometry {
  geometry.rotateX(turn[0]);
  geometry.rotateY(turn[1]);
  geometry.rotateZ(turn[2]);
  geometry.translate(at[0], at[1], at[2]);
  return geometry;
}

export const face = () => placed(new SphereGeometry(0.08, 12, 10), [0, 1.6, 0.022]);

/** Cloth over the head, open around the face, falling to `drop` height and `spread` wide,
 * flattened front to back to hug the neck and shoulders. */
export function headCloth(spread: number, drop: number): BufferGeometry {
  const crown = placed(new SphereGeometry(0.112, 14, 10), [0, 1.61, -0.03]);
  const length = 1.6 - drop;
  const fall = placed(
    new CylinderGeometry(0.118, spread, length, 16, 1, true, 0.75, fullTurn - 1.5),
    [0, drop + length / 2, -0.015],
  ).scale(1, 1, 0.8);
  return merged([crown, fall]);
}

/** A flat piece lying on the cloth at one angle and height, facing out. */
function onCloth(shape: ClothShape, piece: BufferGeometry, angle: number, height: number, lift: number) {
  const facing = new Quaternion().setFromUnitVectors(
    new Vector3(0, 0, 1),
    clothNormal(shape, angle, height),
  );
  const at = clothPoint(shape, angle, height, lift);
  return piece.applyQuaternion(facing).translate(at.x, at.y, at.z);
}

/** The gold octagon crest; KFUPM graduates wear it on the right chest. */
export function crest(shape: ClothShape, angle: number, height: number): BufferGeometry {
  const octagon = new CylinderGeometry(0.052, 0.052, 0.006, 8);
  octagon.rotateY(Math.PI / 8);
  octagon.rotateX(Math.PI / 2);
  return onCloth(shape, octagon, -angle, height, 0.004);
}

/** A gold cord hanging from the chest on one side, ending in a tassel. */
export function cord(shape: ClothShape, angle: number, from: number, to: number): BufferGeometry {
  const top = clothPoint(shape, angle, from, 0.012);
  const length = from - to;
  const string = placed(new CylinderGeometry(0.004, 0.004, length, 4), [top.x, from - length / 2, top.z]);
  const knot = placed(new SphereGeometry(0.014, 6, 5), [top.x, to, top.z]);
  const tassel = placed(new CylinderGeometry(0.006, 0.018, 0.07, 6), [top.x, to - 0.045, top.z]);
  return merged([string, knot, tassel]);
}

/** A hand coming out of the sleeve: `closed` is a fist gathering the cloth at the waist,
 * held across the body; otherwise it hangs open at the side. */
export function hand(shape: ClothShape, angle: number, height: number, closed: boolean): BufferGeometry {
  const at = clothPoint(shape, angle, height, closed ? 0.012 : 0.02);
  const palm = closed ? new CapsuleGeometry(0.036, 0.06, 3, 8).scale(1, 1, 0.6) : new CapsuleGeometry(0.03, 0.08, 3, 8);
  return placed(palm, [at.x, at.y, at.z], closed ? [0, 0, Math.PI / 2] : [0, 0, 0]);
}

/** One black shoe under the hem; the walk moves it (see figure-look.ts). */
export function shoe(side: 1 | -1): BufferGeometry {
  return placed(new BoxGeometry(0.08, 0.05, 0.2), [side * 0.075, 0.025, 0.03]);
}
