// A KFUPM graduate in his bisht, as in the university's photos: one wide black bisht, open
// at the front over a white thobe, whose shoulders and outer arms are satin in the college
// color, edged with thin gold piping. Gold braid runs down both front edges, gold cords hang
// from the chest, and the gold octagon crest sits on the right chest. White ghutra with a
// black agal; no cap. The satin is part of the bisht's own surface, not a layer on top.
// One hand gathers the front of the bisht at the waist, the other hangs from the sleeve.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { type BufferGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2 } from "three";
import { along, bothSides, type ClothRegion, type ClothShape } from "./cloth-surface";
import { cord, crest, face, hand, headCloth, merged, placed, shoe } from "./figure-parts";
import type { FigurePiece } from "./figure-shape";

const bisht: ClothShape = {
  outline: [
    [0.3, 0.27],
    [0.7, 0.28],
    [1.05, 0.295],
    [1.22, 0.275],
    [1.33, 0.225],
    [1.41, 0.16],
    [1.46, 0.1],
    [1.49, 0.08],
  ],
  depthScale: 0.66,
  shoulderHeight: 1.3,
  folds: 9,
};

const hem = 0.3;
const neck = 1.49;
/** Where the satin down the outer arm ends, at the sleeve's opening. */
const satinEnd = 0.8;
const braidWidth = 0.035;
const pipingWidth = 0.04;
const PI = Math.PI;

/** Half the opening at the front, in radians: narrow at the neck, straight below the chest. */
const frontOpening = (height: number) =>
  along(
    [
      [1.2, 0.28],
      [neck, 0.75],
    ],
    height,
  );

/** Inner (toward the chest) and outer (toward the back) edges of the satin at each height. */
const satinInner = (height: number) =>
  Math.max(
    frontOpening(height) + braidWidth,
    along(
      [
        [satinEnd, 1.26],
        [1.1, 1.1],
        [1.28, 0.85],
        [1.36, 0.7],
        [1.42, 0.62],
        [neck, 0.75],
      ],
      height,
    ),
  );
const satinOuter = (height: number) =>
  along(
    [
      [satinEnd, 1.86],
      [1.1, 1.95],
      [1.28, 2.25],
      [1.4, 2.55],
      [neck, 2.6],
    ],
    height,
  );

/** Where the gold piping between the black chest and the satin begins. */
const pipingStart = (height: number) =>
  Math.max(frontOpening(height) + braidWidth, satinInner(height) - pipingWidth);

const region = (from: number, to: number, angles: ClothRegion["angles"]): ClothRegion => ({
  from,
  to,
  angles,
});

const blackRegions = [
  region(hem, satinEnd, (height) => [frontOpening(height) + braidWidth, PI]),
  region(satinEnd, neck, (height) => [frontOpening(height) + braidWidth, pipingStart(height)]),
  region(satinEnd, neck, (height) => [satinOuter(height), PI]),
];
const satinRegion = region(satinEnd, neck, (height) => [satinInner(height), satinOuter(height)]);
const goldRegions = [
  region(hem, neck, (height) => [frontOpening(height), frontOpening(height) + braidWidth]),
  region(satinEnd, neck, (height) => [pipingStart(height), satinInner(height)]),
];

const regionsOf = (regions: ClothRegion[]) =>
  merged(regions.flatMap((one) => bothSides(bisht, one)));

/** The white thobe under the bisht, down to the ankles. */
function thobe(): BufferGeometry {
  const outline = [
    [0.21, 0.07],
    [0.2, 0.5],
    [0.19, 1.2],
    [0.13, 1.42],
    [0.07, 1.5],
  ].map(([radius, height]) => new Vector2(radius, height));
  return new LatheGeometry(outline, 18).scale(1, 1, 0.75);
}

/** The ghutra's two front ends, falling over the chest on top of the bisht. */
const ghutraFront = () =>
  bothSides(bisht, {
    from: 1.2,
    to: 1.42,
    angles: (height) => [frontOpening(height) - 0.06, frontOpening(height) + 0.3],
    offset: 0.012,
  });

export function bishtPieces(): FigurePiece[] {
  const agal = (height: number) =>
    placed(new TorusGeometry(0.086, 0.012, 6, 18), [0, height, -0.03], [PI / 2, 0, 0]);
  const neckBand = placed(new CylinderGeometry(0.075, 0.08, 0.05, 12, 1, true), [0, 1.49, 0]);
  return [
    {
      material: "gown",
      geometry: merged([regionsOf(blackRegions), agal(1.675), agal(1.7)]),
    },
    { material: "satin", geometry: regionsOf([satinRegion]) },
    {
      material: "gold",
      geometry: merged([
        regionsOf(goldRegions),
        crest(bisht, 0.72, 1.17),
        cord(bisht, 0.42, 1.22, 0.96),
        cord(bisht, -0.42, 1.22, 0.96),
      ]),
    },
    {
      material: "white",
      geometry: merged([thobe(), neckBand, headCloth(0.2, 1.38), ...ghutraFront()]),
    },
    {
      material: "skin",
      geometry: merged([face(), hand(bisht, -0.3, 0.98, true), hand(bisht, PI / 2 + 0.15, 0.74, false)]),
    },
    { material: "gown", geometry: shoe(1), foot: 1 },
    { material: "gown", geometry: shoe(-1), foot: -1 },
  ];
}
