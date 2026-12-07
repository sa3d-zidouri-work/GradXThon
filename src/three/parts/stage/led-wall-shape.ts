// The LED wall behind the stage as a part, modeled on the Class 55 ceremony photo: a black
// backing structure, one big center screen and two side screens in glowing green frames,
// mosaic LED columns between them, and a tall lit tower at each end. Returns the welded frame
// pieces plus where each screen, column and tower face goes, so StageSet can put the live
// screen feed and the textures on them. Stage frame as in stage-deck-shape.
// Detailed 3D landmark parts (features 11, 17). Owner: landmark parts (src/three/parts).
import type { BufferGeometry } from "three";
import { box, type Triple, weldByMaterial } from "../part-kit";
import { deckHeight } from "./stage-deck-shape";

/** A flat panel facing +x: center, width (along z) and height. */
export interface WallPanel {
  center: Triple;
  width: number;
  height: number;
}

const wallHeight = 11.5;
const frameBar = 0.28;

function frameAround(panel: WallPanel, x: number): BufferGeometry[] {
  const [, y, z] = panel.center;
  const halfW = panel.width / 2 + frameBar / 2;
  const halfH = panel.height / 2 + frameBar / 2;
  return [
    box([0.12, frameBar, panel.width + frameBar * 2], [x, y + halfH, z]),
    box([0.12, frameBar, panel.width + frameBar * 2], [x, y - halfH, z]),
    box([0.12, panel.height, frameBar], [x, y, z + halfW]),
    box([0.12, panel.height, frameBar], [x, y, z - halfW]),
  ];
}

export function ledWallShape(depth: number, width: number) {
  const wallX = -depth / 2 - 0.4;
  const faceX = wallX + 0.42;
  const screenBottom = deckHeight + 1.1;
  const center: WallPanel = {
    center: [faceX, screenBottom + 3.8, 0],
    width: 13.5,
    height: 7.6,
  };
  const sides: WallPanel[] = [-1, 1].map((side) => ({
    center: [faceX, screenBottom + 3.1, side * 12.6],
    width: 8.4,
    height: 4.7,
  }));
  const columns: WallPanel[] = [-1, 1].flatMap((side) => [
    { center: [faceX, screenBottom + 3.6, side * 7.6], width: 1.5, height: 7.2 },
    { center: [faceX, screenBottom + 3.2, side * 17.6], width: 1.4, height: 6.4 },
  ]);
  const towerZ = width / 2 + 2.6;
  const towerHeight = 15;
  const towers: WallPanel[] = [-1, 1].map((side) => ({
    center: [wallX + 1.62, towerHeight / 2 + 0.5, side * towerZ],
    width: 2.6,
    height: towerHeight - 3,
  }));

  const pieces = weldByMaterial({
    backing: [
      box([0.8, wallHeight, width + 1.5], [wallX, wallHeight / 2, 0]),
      box([0.5, 0.6, width + 1.5], [wallX + 0.3, wallHeight + 0.3, 0]),
    ],
    frame: [center, ...sides].flatMap((panel) => frameAround(panel, faceX + 0.04)),
    cladding: [-1, 1].flatMap((side) => [
      box([3.2, towerHeight, 3.2], [wallX + 0, towerHeight / 2, side * towerZ]),
      box([2.6, 9, 2.6], [wallX - 0.2, 4.5, side * (towerZ + 2.9)]),
      box([3.6, 0.5, 3.6], [wallX, towerHeight + 0.25, side * towerZ]),
    ]),
  });
  return { pieces, center, sides, columns, towers, topY: wallHeight };
}
