// The shape of a KFUPM graduate, as in the university's own photos, built once per variant
// and shared by every figure, single or instanced. Men: a black bisht open at the front over
// a white thobe, satin over the shoulders and down the sleeves in the college color, gold
// trim and crest, white ghutra with a black agal, no cap. Women: a black gown with a satin
// collar in the college color, gold crest, hijab, and a black mortarboard with a gold
// tassel. Each piece is drawn in one material (see figure-look.ts). Meters; the figure
// stands on y = 0 and faces +z. The gowned figure used everywhere. Owner: stream 6.
import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { FigureVariant } from "./figure-pose";

/** Eye height of a standing figure, for the first-person ride. */
export const figureEyeHeight = 1.6;
/** How far a seated figure sits lower than a standing one. */
export const seatedDrop = 0.45;

/** gown: black cloth (and the agal and cap); satin: the college color; white: thobe and
 * ghutra; headwear: the hijab. */
export type FigureMaterial = "gown" | "satin" | "gold" | "white" | "headwear" | "skin";

export interface FigurePiece {
  material: FigureMaterial;
  geometry: BufferGeometry;
}

type Triple = [number, number, number];
const fullTurn = Math.PI * 2;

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

/** The gown body; `frontGap` leaves the front open (radians), as a bisht is worn. */
function gownBody(scale = 1, frontGap = 0): BufferGeometry {
  const outline = gownOutline.map(([radius, height]) => new Vector2(radius * scale, height));
  return new LatheGeometry(outline, 12, frontGap / 2, fullTurn - frontGap);
}

function sleeve(side: number): BufferGeometry {
  return placed(
    new CylinderGeometry(0.06, 0.11, 0.5, 6),
    [side * 0.21, 1.12, 0.05],
    [-0.3, 0, side * 0.25],
  );
}

/** The satin over the outer half of a sleeve. */
function sleeveSatin(side: number): BufferGeometry {
  const outerHalf = new CylinderGeometry(
    0.065,
    0.116,
    0.48,
    6,
    1,
    true,
    side > 0 ? 0 : Math.PI,
    Math.PI,
  );
  return placed(outerHalf, [side * 0.21, 1.12, 0.05], [-0.3, 0, side * 0.25]);
}

/** Satin around the shoulders, open at the front. */
function shoulderSatin(bottomRadius: number): BufferGeometry {
  return placed(
    new CylinderGeometry(0.12, bottomRadius, 0.16, 12, 1, true, 0.5, fullTurn - 1),
    [0, 1.33, 0],
  );
}

/** Cloth over the head and falling to the shoulders, open around the face. */
function headCloth(spread: number): BufferGeometry {
  const crown = placed(new SphereGeometry(0.112, 10, 8), [0, 1.59, -0.03]);
  const drape = placed(
    new CylinderGeometry(0.1, spread, 0.34, 12, 1, true, 0.6, fullTurn - 1.2),
    [0, 1.46, -0.01],
  );
  return mergeGeometries([crown, drape]);
}

const face = () => placed(new SphereGeometry(0.085, 8, 6), [0, 1.58, 0.035]);
const crest = () => placed(new BoxGeometry(0.07, 0.07, 0.012), [0.09, 1.19, 0.185]);

/** One gold edge of the bisht's open front, from the hem to the shoulder. */
function bishtEdge(side: number): BufferGeometry {
  return placed(new BoxGeometry(0.014, 1.05, 0.014), [side * 0.095, 0.86, 0.2], [-0.1, 0, 0]);
}

function menPieces(): FigurePiece[] {
  const agal = (height: number) =>
    placed(new TorusGeometry(0.085, 0.012, 6, 14), [0, height, -0.03], [Math.PI / 2, 0, 0]);
  return [
    {
      material: "gown",
      geometry: mergeGeometries([
        gownBody(1.04, 0.9),
        sleeve(-1),
        sleeve(1),
        agal(1.655),
        agal(1.68),
      ]),
    },
    { material: "white", geometry: mergeGeometries([gownBody(0.96), headCloth(0.2)]) },
    {
      material: "satin",
      geometry: mergeGeometries([shoulderSatin(0.225), sleeveSatin(-1), sleeveSatin(1)]),
    },
    { material: "gold", geometry: mergeGeometries([bishtEdge(-1), bishtEdge(1), crest()]) },
    { material: "skin", geometry: face() },
  ];
}

/** One arm of the satin V collar, from the shoulder down to the middle of the chest. */
function collarArm(side: number): BufferGeometry {
  return placed(
    new BoxGeometry(0.075, 0.34, 0.014),
    [side * 0.075, 1.29, 0.178],
    [-0.25, 0, side * 0.55],
  );
}

function womenPieces(): FigurePiece[] {
  const capBoard = placed(new BoxGeometry(0.34, 0.025, 0.34), [0, 1.74, -0.01]);
  const capCrown = placed(new CylinderGeometry(0.105, 0.11, 0.08, 8), [0, 1.69, -0.01]);
  const backPanel = placed(new BoxGeometry(0.28, 0.32, 0.02), [0, 1.23, -0.19], [0.15, 0, 0]);
  const tassel = placed(new BoxGeometry(0.016, 0.13, 0.016), [0.16, 1.68, 0.02]);
  const bib = placed(new BoxGeometry(0.15, 0.12, 0.02), [0, 1.43, 0.12], [-0.3, 0, 0]);
  return [
    {
      material: "gown",
      geometry: mergeGeometries([gownBody(), sleeve(-1), sleeve(1), capBoard, capCrown]),
    },
    { material: "headwear", geometry: mergeGeometries([headCloth(0.24), bib]) },
    {
      material: "satin",
      geometry: mergeGeometries([shoulderSatin(0.2), collarArm(-1), collarArm(1), backPanel]),
    },
    { material: "gold", geometry: mergeGeometries([tassel, crest()]) },
    { material: "skin", geometry: face() },
  ];
}

const sharedPieces: Partial<Record<FigureVariant, FigurePiece[]>> = {};

/** The figure's pieces for one variant, built on first use and shared after that. */
export function getFigurePieces(variant: FigureVariant): FigurePiece[] {
  sharedPieces[variant] ??= variant === "female" ? womenPieces() : menPieces();
  return sharedPieces[variant];
}
