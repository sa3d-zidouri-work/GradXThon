// The floodlight mast as a part: a concrete footing, a tapered four-legged steel lattice with
// X bracing on every face, a ladder, a service platform with a railing, and a lamp head of
// 4 x 6 lamps on a steel frame. The mast stands on y = 0; the head is built facing +z so the
// scene can aim it at the field. Detailed 3D landmark parts (feature 17).
// Owner: landmark parts (src/three/parts).
import { CylinderGeometry, type BufferGeometry } from "three";
import { box, buildOnce, placed, post, strut, type Triple, weldByMaterial } from "../part-kit";

export const mastSize = {
  /** Height of the lamp head's center, matching stadium-shape's floodlightMasts. */
  height: 34,
  baseHalfWidth: 1.5,
  topHalfWidth: 0.55,
  levels: 13,
  head: { width: 7.2, height: 4.4, rows: 4, columns: 6 },
};

/** Where a leg is at height y, for leg corner (sx, sz) = (±1, ±1). */
function legPoint(sx: number, sz: number, y: number): Triple {
  const topY = mastSize.height - 2;
  const t = y / topY;
  const half = mastSize.baseHalfWidth + (mastSize.topHalfWidth - mastSize.baseHalfWidth) * t;
  return [sx * half, y, sz * half];
}

const faces: [[number, number], [number, number]][] = [
  [
    [-1, -1],
    [1, -1],
  ],
  [
    [1, -1],
    [1, 1],
  ],
  [
    [1, 1],
    [-1, 1],
  ],
  [
    [-1, 1],
    [-1, -1],
  ],
];

function lattice(): BufferGeometry[] {
  const topY = mastSize.height - 2;
  const step = topY / mastSize.levels;
  const pieces: BufferGeometry[] = [];
  for (const [sx, sz] of faces.map(([a]) => a)) {
    pieces.push(strut(legPoint(sx, sz, 0), legPoint(sx, sz, topY), 0.13, 6));
  }
  for (let level = 0; level < mastSize.levels; level++) {
    const low = level * step;
    const high = low + step;
    for (const [[ax, az], [bx, bz]] of faces) {
      pieces.push(strut(legPoint(ax, az, high), legPoint(bx, bz, high), 0.06));
      pieces.push(strut(legPoint(ax, az, low), legPoint(bx, bz, high), 0.045));
      pieces.push(strut(legPoint(bx, bz, low), legPoint(ax, az, high), 0.045));
    }
  }
  return pieces;
}

/** A caged ladder up the face that looks away from the field (+x side of the mast). */
function ladder(): BufferGeometry[] {
  const topY = mastSize.height - 2;
  const pieces: BufferGeometry[] = [];
  for (const side of [-0.25, 0.25]) {
    pieces.push(strut([mastSize.baseHalfWidth + 0.35, 0, side], [0.95, topY, side], 0.03));
  }
  for (let y = 0.4; y < topY; y += 0.9) {
    const [x] = legPoint(1, 1, y);
    pieces.push(strut([x + 0.32, y, -0.25], [x + 0.32, y, 0.25], 0.02));
  }
  return pieces;
}

function platform(): BufferGeometry[] {
  const y = mastSize.height - 2;
  const pieces = [box([3.2, 0.15, 3.2], [0, y, 0])];
  for (let corner = 0; corner < 12; corner++) {
    const angle = (corner / 12) * Math.PI * 2;
    pieces.push(
      post(0.03, 0.03, 1.1, [Math.cos(angle) * 1.55, y + 0.6, Math.sin(angle) * 1.55], 4),
    );
  }
  pieces.push(placed(new CylinderGeometry(1.58, 1.58, 0.06, 24, 1, true), [0, y + 1.15, 0]));
  return pieces;
}

/** The lamp head, centered on the origin and facing +z (lamps on its +z face). */
function lampHead() {
  const { width, height, rows, columns } = mastSize.head;
  const frame: BufferGeometry[] = [
    box([width, 0.18, 0.3], [0, height / 2, 0]),
    box([width, 0.18, 0.3], [0, -height / 2, 0]),
    box([0.18, height, 0.3], [-width / 2, 0, 0]),
    box([0.18, height, 0.3], [width / 2, 0, 0]),
    box([0.25, 2.6, 0.25], [0, -height / 2 - 1.2, -0.3]),
  ];
  const housings: BufferGeometry[] = [];
  const lenses: BufferGeometry[] = [];
  const cellW = width / columns;
  const cellH = height / rows;
  for (let row = 0; row < rows; row++) {
    frame.push(box([width, 0.08, 0.2], [0, -height / 2 + cellH * (row + 1), -0.05]));
    for (let column = 0; column < columns; column++) {
      const x = -width / 2 + cellW * (column + 0.5);
      const y = -height / 2 + cellH * (row + 0.5);
      housings.push(
        placed(new CylinderGeometry(0.42, 0.34, 0.55, 12), [x, y, 0.25], [Math.PI / 2, 0, 0]),
      );
      lenses.push(
        placed(new CylinderGeometry(0.36, 0.36, 0.04, 12), [x, y, 0.54], [Math.PI / 2, 0, 0]),
      );
    }
  }
  return { frame, housings, lenses };
}

export const floodlightMastShape = buildOnce(() => {
  const head = lampHead();
  return {
    mast: weldByMaterial({
      concrete: [box([4.2, 0.9, 4.2], [0, 0.45, 0]), box([3.4, 0.5, 3.4], [0, 1.1, 0])],
      steel: [...lattice(), ...ladder(), ...platform()],
    }),
    head: weldByMaterial({
      steel: head.frame,
      housing: head.housings,
      lens: head.lenses,
    }),
  };
});
