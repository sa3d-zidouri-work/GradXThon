// The LED wall behind the stage as a part. Its line comes from the organizers' CAD seating
// plan (stage-plan): straight across the back, then angled forward on both sides. Its look is
// modeled on the Class 55 ceremony photo: a black backing, a big center screen and a side
// screen on each angled wing in glowing green frames, mosaic LED columns beside the center
// screen, and a tall lit tower behind each wing's end. Returns the welded pieces plus where
// each screen, column and tower face goes, so StageSet can put the textures on them.
// Stage frame as in stage-deck-shape. Detailed 3D landmark parts (features 11, 17).
// Owner: landmark parts (src/three/parts).
import type { BufferGeometry } from "three";
import { box, placed, type Triple, weld, weldByMaterial } from "../part-kit";
import { deckHeight } from "./stage-deck-shape";
import { sideTurn, wallLine } from "./stage-plan";

/** A flat panel facing +x before its turn about +y: center, width, height. */
export interface WallPanel {
  center: Triple;
  width: number;
  height: number;
  turn: number;
}

const wallHeight = 11.5;
const backingThickness = 0.8;
const frameBar = 0.28;
const screenBottom = deckHeight + 1.1;

const [wallBack, wallCorner, wallEnd] = wallLine;
const centerWidth = 2 * Math.abs(wallCorner[1]);
const wingLength = Math.hypot(wallEnd[0] - wallCorner[0], wallEnd[1] - wallCorner[1]);

/** Center of the north wing (z < 0) on the wall line; `side` -1 is north, 1 south. */
function wingMiddle(side: number): [number, number] {
  return [(wallCorner[0] + wallEnd[0]) / 2, (-side * (wallCorner[1] + wallEnd[1])) / 2];
}

/** A glowing frame around a panel, built facing +x and then turned with it. */
function frameAround(panel: WallPanel): BufferGeometry {
  const halfW = panel.width / 2 + frameBar / 2;
  const halfH = panel.height / 2 + frameBar / 2;
  const frame = weld([
    box([0.12, frameBar, panel.width + frameBar * 2], [0.04, halfH, 0]),
    box([0.12, frameBar, panel.width + frameBar * 2], [0.04, -halfH, 0]),
    box([0.12, panel.height, frameBar], [0.04, 0, halfW]),
    box([0.12, panel.height, frameBar], [0.04, 0, -halfW]),
  ]);
  return placed(frame, panel.center, [0, panel.turn, 0]);
}

/** The black backing behind one stretch of wall, set back from the screen line. */
function backing(length: number, [x, z]: [number, number], turn: number): BufferGeometry[] {
  const pieces = weld([
    box([backingThickness, wallHeight, length], [-backingThickness / 2, wallHeight / 2, 0]),
    box([0.5, 0.6, length], [-0.25, wallHeight + 0.3, 0]),
  ]);
  return [placed(pieces, [x, 0, z], [0, turn, 0])];
}

export function ledWallShape() {
  const faceX = wallBack[0] + 0.02;
  const center: WallPanel = {
    center: [faceX, screenBottom + 3.8, 0],
    width: 13.5,
    height: 7.6,
    turn: 0,
  };
  const columns: WallPanel[] = [-1, 1].map((side) => ({
    center: [faceX, screenBottom + 3.6, side * 7.45],
    width: 1.0,
    height: 7.2,
    turn: 0,
  }));
  const sides: WallPanel[] = [-1, 1].map((side) => {
    const [x, z] = wingMiddle(side);
    const turn = -side * sideTurn;
    return {
      center: [x + 0.02 * Math.cos(turn), screenBottom + 3.1, z - 0.02 * Math.sin(turn)],
      width: 8.4,
      height: 4.7,
      turn,
    };
  });
  const towerHeight = 15;
  const towerSpots: [number, number][] = [-1, 1].map((side) => [
    wallEnd[0] - 2.2,
    -side * wallEnd[1] * 1.1,
  ]);
  const towers: WallPanel[] = towerSpots.map(([x, z]) => ({
    center: [x + 1.62, towerHeight / 2 + 0.5, z],
    width: 2.6,
    height: towerHeight - 3,
    turn: 0,
  }));

  const pieces = weldByMaterial({
    backing: [
      ...backing(centerWidth + 0.4, [wallBack[0], 0], 0),
      ...[-1, 1].flatMap((side) => backing(wingLength, wingMiddle(side), -side * sideTurn)),
    ],
    frame: [center, ...sides].map(frameAround),
    cladding: towerSpots.flatMap(([x, z]) => [
      box([3.2, towerHeight, 3.2], [x, towerHeight / 2, z]),
      box([3.6, 0.5, 3.6], [x, towerHeight + 0.25, z]),
    ]),
  });
  return { pieces, center, sides, columns, towers, topY: wallHeight };
}
