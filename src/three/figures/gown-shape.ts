// A KFUPM woman graduate, as in the university's photos: a full black gown, a satin collar
// in the college color worn like a scarf over the shoulders and meeting in a V on the chest,
// the gold octagon crest on the right chest, a black hijab, and a black mortarboard with a
// gold tassel.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { BoxGeometry, CylinderGeometry } from "three";
import { along, bothSides, type ClothShape, clothPatch } from "./cloth-surface";
import { crest, face, headCloth, merged, placed, shoe } from "./figure-parts";
import type { FigurePiece } from "./figure-shape";

const gown: ClothShape = {
  outline: [
    [0.06, 0.29],
    [0.5, 0.275],
    [0.95, 0.262],
    [1.2, 0.25],
    [1.32, 0.215],
    [1.4, 0.16],
    [1.45, 0.1],
    [1.48, 0.08],
  ],
  depthScale: 0.68,
  shoulderHeight: 1.28,
  folds: 11,
};

const neck = 1.48;
/** Where the two sides of the satin collar meet on the chest. */
const collarTip = 1.17;

/** The collar's edge toward the chest and its edge toward the arm, at each height. */
const collarInner = (height: number) =>
  along(
    [
      [collarTip, 0],
      [1.3, 0.36],
      [1.4, 0.6],
      [neck, 0.7],
    ],
    height,
  );
const collarOuter = (height: number) =>
  along(
    [
      [collarTip, 0.1],
      [1.3, 0.92],
      [1.38, 1.7],
      [1.43, Math.PI],
      [neck, Math.PI],
    ],
    height,
  );

function mortarboard() {
  const board = placed(new BoxGeometry(0.34, 0.025, 0.34), [0, 1.765, -0.01]);
  const crown = placed(new CylinderGeometry(0.105, 0.11, 0.08, 10), [0, 1.715, -0.01]);
  return merged([board, crown]);
}

function tassel() {
  const string = placed(new BoxGeometry(0.17, 0.006, 0.006), [0.085, 1.781, -0.01]);
  const hanging = placed(new CylinderGeometry(0.006, 0.016, 0.12, 6), [0.17, 1.72, -0.01]);
  return merged([string, hanging]);
}

export function gownPieces(): FigurePiece[] {
  const body = bothSides(gown, { from: 0.06, to: neck, angles: () => [0, Math.PI] });
  const collar = bothSides(gown, {
    from: collarTip,
    to: neck,
    angles: (height) => [collarInner(height), collarOuter(height)],
    offset: 0.006,
  });
  const underChin = clothPatch(gown, {
    from: 1.36,
    to: 1.5,
    angles: (height) => {
      const half = along([[1.36, 0.25], [1.5, 0.55]], height);
      return [-half, half];
    },
    offset: 0.014,
  });
  return [
    { material: "gown", geometry: merged([...body, mortarboard()]) },
    { material: "satin", geometry: merged(collar) },
    { material: "headwear", geometry: merged([headCloth(0.19, 1.4), underChin]) },
    { material: "gold", geometry: merged([tassel(), crest(gown, 0.52, 1.08)]) },
    { material: "skin", geometry: face() },
    { material: "gown", geometry: shoe(1), foot: 1 },
    { material: "gown", geometry: shoe(-1), foot: -1 },
  ];
}
