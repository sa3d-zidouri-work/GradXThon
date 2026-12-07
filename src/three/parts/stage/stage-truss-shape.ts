// The lighting truss over the stage as a part: a square box truss (four chords laced on every
// face) spanning the LED wall, a row of bulbs along its front like the Class 55 photo, moving
// head fixtures on top and a line-array speaker hanging at each end. Stage frame as in
// stage-deck-shape. Detailed 3D landmark parts (feature 17).
// Owner: landmark parts (src/three/parts).
import { CylinderGeometry, SphereGeometry, type BufferGeometry } from "three";
import { box, placed, strut, type Triple, weldByMaterial } from "../part-kit";

const section = 0.9;
const bay = 1.2;

function boxTruss(x: number, y: number, length: number): BufferGeometry[] {
  const half = section / 2;
  const corners: [number, number][] = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ];
  const at = (corner: [number, number], z: number): Triple => [x + corner[0], y + corner[1], z];
  const pieces: BufferGeometry[] = corners.map((corner) =>
    strut(at(corner, -length / 2), at(corner, length / 2), 0.05, 6),
  );
  const bays = Math.round(length / bay);
  for (let index = 0; index < bays; index++) {
    const z0 = -length / 2 + index * bay;
    const z1 = z0 + bay;
    corners.forEach((corner, side) => {
      const next = corners[(side + 1) % 4];
      pieces.push(strut(at(corner, z0), at(next, z0), 0.025));
      pieces.push(strut(at(corner, index % 2 ? z0 : z1), at(next, index % 2 ? z1 : z0), 0.022));
    });
  }
  return pieces;
}

function bulbs(x: number, y: number, length: number): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  for (let z = -length / 2 + 0.4; z <= length / 2 - 0.4; z += 0.6) {
    pieces.push(
      placed(new SphereGeometry(0.11, 8, 6), [x + section / 2 + 0.12, y - section / 2, z]),
    );
  }
  return pieces;
}

function movingHeads(x: number, y: number, length: number): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  for (let z = -length / 2 + 2; z <= length / 2 - 2; z += 4.2) {
    pieces.push(box([0.5, 0.25, 0.6], [x, y + section / 2 + 0.13, z]));
    pieces.push(placed(new CylinderGeometry(0.22, 0.26, 0.55, 10), [x, y + section / 2 + 0.55, z]));
  }
  return pieces;
}

function lineArray(x: number, y: number, z: number): BufferGeometry[] {
  return Array.from({ length: 7 }, (_, index) =>
    box(
      [0.9, 0.42, 1.1],
      [x + 0.05 * index * index * 0.2, y - 0.5 - index * 0.44, z],
      [0, 0, -index * 0.035],
    ),
  );
}

export function stageTrussShape(trussX: number, trussY: number, length: number) {
  return weldByMaterial({
    steel: [
      ...boxTruss(trussX, trussY, length),
      ...[-1, 1].map((side) =>
        strut(
          [trussX, trussY, side * (length / 2 - 3)],
          [trussX, trussY - 1.2, side * (length / 2 - 3)],
          0.04,
        ),
      ),
    ],
    bulb: bulbs(trussX, trussY, length),
    fixture: [
      ...movingHeads(trussX, trussY, length),
      ...[-1, 1].flatMap((side) => lineArray(trussX + 0.6, trussY - 0.7, side * (length / 2 - 3))),
    ],
  });
}
