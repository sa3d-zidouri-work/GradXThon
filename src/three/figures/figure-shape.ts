// The shape of a gowned graduate, built once and shared by every figure, single or
// instanced: the gown with bell sleeves and mortarboard, the head, and the stole, hood and
// tassel that take the college color. Meters; the figure stands on y = 0 and faces +z.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Eye height of a standing figure, for the first-person ride. */
export const figureEyeHeight = 1.6;
/** How far a seated figure sits lower than a standing one. */
export const seatedDrop = 0.45;

export interface FigureParts {
  /** Gown, sleeves and mortarboard: drawn in the gown color. */
  gown: BufferGeometry;
  /** Head and neck: skin, or the headscarf color. */
  head: BufferGeometry;
  /** Stole, hood and tassel: the college color. */
  stole: BufferGeometry;
}

type Triple = [number, number, number];

function placed(geometry: BufferGeometry, at: Triple, turn: Triple = [0, 0, 0]): BufferGeometry {
  geometry.rotateX(turn[0]);
  geometry.rotateY(turn[1]);
  geometry.rotateZ(turn[2]);
  geometry.translate(at[0], at[1], at[2]);
  return geometry;
}

/** Radius of the gown at each height, from the hem up to the shoulders. */
const gownOutline: [number, number][] = [
  [0, 0.02],
  [0.29, 0.02],
  [0.27, 0.35],
  [0.22, 0.85],
  [0.2, 1.2],
  [0.16, 1.38],
  [0.07, 1.46],
  [0, 1.47],
];

function buildGown(): BufferGeometry {
  const body = new LatheGeometry(
    gownOutline.map(([radius, height]) => new Vector2(radius, height)),
    10,
  );
  const sleeve = (side: number) =>
    placed(
      new CylinderGeometry(0.06, 0.11, 0.5, 6),
      [side * 0.21, 1.12, 0.05],
      [-0.3, 0, side * 0.25],
    );
  const capBoard = placed(new BoxGeometry(0.34, 0.025, 0.34), [0, 1.72, 0]);
  const capCrown = placed(new CylinderGeometry(0.105, 0.11, 0.08, 8), [0, 1.67, 0]);
  return mergeGeometries([body, sleeve(-1), sleeve(1), capBoard, capCrown]);
}

function buildHead(): BufferGeometry {
  const head = placed(new SphereGeometry(0.105, 8, 6), [0, 1.58, 0]);
  const neck = placed(new CylinderGeometry(0.045, 0.05, 0.1, 6), [0, 1.48, 0]);
  return mergeGeometries([head, neck]);
}

function buildStole(): BufferGeometry {
  const band = (side: number) =>
    placed(new BoxGeometry(0.075, 0.75, 0.015), [side * 0.075, 1.08, 0.215], [-0.13, 0, 0]);
  const hood = placed(new BoxGeometry(0.26, 0.35, 0.02), [0, 1.22, -0.19], [0.15, 0, 0]);
  const tassel = placed(new BoxGeometry(0.015, 0.12, 0.015), [0.16, 1.66, 0]);
  return mergeGeometries([band(-1), band(1), hood, tassel]);
}

let sharedParts: FigureParts | null = null;

/** The figure's three parts, built on first use and shared by every figure after that. */
export function getFigureParts(): FigureParts {
  sharedParts ??= { gown: buildGown(), head: buildHead(), stole: buildStole() };
  return sharedParts;
}
