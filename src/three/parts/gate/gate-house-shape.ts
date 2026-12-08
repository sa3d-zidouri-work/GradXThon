// The stadium gate as a part: two stone pillars with plinths, caps and lanterns, a lintel
// that carries the lit band and the number sign, a canopy over four turnstile lanes, two open
// barred gate leaves and fence runs on both sides. Local frame: x along the fence, +z into the
// stadium, y up, centered on the gate. The whole gate stays under the stands' top walkway
// sightline, so from any field chair it hides behind the bowl instead of floating above it.
// Detailed 3D landmark parts (features 11, 18).
// Owner: landmark parts (src/three/parts).
import type { BufferGeometry } from "three";
import { box, buildOnce, post, strut, weldByMaterial } from "../part-kit";

export const gateSize = {
  pillarX: 4.6,
  pillarHeight: 5.2,
  lintelY: 5.6,
  /** The round number sign hangs on both faces of the lintel, just in front of its cap. */
  signFaceZ: 0.84,
  signDiameter: 1.8,
  /** Highest point of the gate: under the stands' sightline seen from the field (about 7.3 m). */
  topY: 6.6,
  canopyY: 4.4,
  fenceReach: 15,
  laneCount: 4,
};

function pillars() {
  const stone: BufferGeometry[] = [];
  const lamps: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const x = side * gateSize.pillarX;
    stone.push(box([1.9, 0.7, 1.9], [x, 0.35, 0]));
    stone.push(box([1.4, gateSize.pillarHeight, 1.4], [x, gateSize.pillarHeight / 2, 0]));
    stone.push(box([1.8, 0.35, 1.8], [x, gateSize.pillarHeight - 1.2, 0]));
    for (const face of [-1, 1]) {
      lamps.push(box([0.3, 0.5, 0.12], [x, 3.4, face * 0.76]));
    }
  }
  stone.push(box([11, 1.3, 1.3], [0, gateSize.lintelY, 0]));
  stone.push(box([11.6, 0.3, 1.6], [0, gateSize.lintelY + 0.8, 0]));
  return { stone, lamps };
}

function bands(): BufferGeometry[] {
  return [-1, 1].map((face) => box([9.8, 0.36, 0.06], [0, gateSize.lintelY - 0.15, face * 0.68]));
}

function canopy() {
  const { canopyY } = gateSize;
  const roof = [box([10, 0.22, 5.4], [0, canopyY, 2.2])];
  const steel = [-3.9, 3.9].map((x) => post(0.09, 0.09, canopyY - 0.1, [x, canopyY / 2, 4.6], 6));
  return { roof, steel };
}

function turnstiles(): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  const span = 7.2;
  for (let index = 0; index <= gateSize.laneCount; index++) {
    const x = -span / 2 + (span / gateSize.laneCount) * index;
    pieces.push(box([0.32, 1.0, 1.4], [x, 0.5, 1.6]));
    if (index < gateSize.laneCount) {
      for (let arm = 0; arm < 3; arm++) {
        const angle = (arm / 3) * Math.PI * 2;
        const tip: [number, number, number] = [
          x + 0.7,
          0.95 + Math.sin(angle) * 0.3,
          1.6 + Math.cos(angle) * 0.3,
        ];
        pieces.push(strut([x + 0.16, 0.95, 1.6], tip, 0.025));
      }
    }
  }
  return pieces;
}

/** An open barred leaf, swung back against the fence on one side. */
function gateLeaf(side: number): BufferGeometry[] {
  const hingeX = side * (gateSize.pillarX - 0.7);
  const width = 3.6;
  const pieces: BufferGeometry[] = [];
  const along = (t: number): [number, number] => [hingeX + side * 0.15, -0.75 - t * width];
  for (const y of [0.25, 2.9]) {
    const [x0, z0] = along(0);
    const [x1, z1] = along(1);
    pieces.push(strut([x0, y, z0], [x1, y, z1], 0.05));
  }
  for (let bar = 0; bar <= 12; bar++) {
    const [x, z] = along(bar / 12);
    pieces.push(strut([x, 0.15, z], [x, 3.1, z], 0.025));
  }
  return pieces;
}

function fences(): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const start = gateSize.pillarX + 0.7;
    for (let x = start; x <= gateSize.fenceReach; x += 2.5) {
      pieces.push(post(0.06, 0.06, 2.6, [side * x, 1.3, 0], 6));
    }
    for (const y of [0.3, 1.4, 2.5]) {
      pieces.push(strut([side * start, y, 0], [side * gateSize.fenceReach, y, 0], 0.035));
    }
    for (let x = start + 0.25; x < gateSize.fenceReach; x += 0.25) {
      pieces.push(strut([side * x, 0.3, 0], [side * x, 2.5, 0], 0.012, 3));
    }
  }
  return pieces;
}

export const gateHouseShape = buildOnce(() => {
  const { stone, lamps } = pillars();
  const shade = canopy();
  return weldByMaterial({
    stone,
    roof: shade.roof,
    paving: [box([12.5, 0.06, 9], [0, 0.03, 1.5])],
    steel: [...shade.steel, ...turnstiles(), ...gateLeaf(-1), ...gateLeaf(1), ...fences()],
    band: bands(),
    lamp: lamps,
  });
});
