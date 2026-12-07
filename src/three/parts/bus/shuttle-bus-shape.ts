// The campus shuttle as a part: a rounded body extruded from its side profile, a long window
// band, a raked windscreen, two doors on the kerb side, six wheels with rims, a roof air unit,
// lights, and the line's livery stripe and destination sign. Length runs along +x (front at
// +x), the kerb side is +z, wheels stand on y = 0. Detailed 3D landmark parts (feature 24).
// Owner: landmark parts (src/three/parts).
import { CylinderGeometry, ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { box, buildOnce, placed, weldByMaterial } from "../part-kit";

export const busSize = { length: 11.6, width: 2.5, height: 3.3, clearance: 0.35 };

const halfLength = busSize.length / 2;
const halfWidth = busSize.width / 2;

/** Side profile: a long box with a rounded roofline and a slightly raked nose. */
function bodyProfile(): Shape {
  const top = busSize.height;
  const bottom = busSize.clearance;
  const shape = new Shape();
  shape.moveTo(-halfLength, bottom + 0.2);
  shape.quadraticCurveTo(-halfLength, bottom, -halfLength + 0.2, bottom);
  shape.lineTo(halfLength - 0.25, bottom);
  shape.quadraticCurveTo(halfLength, bottom, halfLength, bottom + 0.3);
  shape.lineTo(halfLength - 0.12, top - 0.55);
  shape.quadraticCurveTo(halfLength - 0.25, top, halfLength - 0.8, top);
  shape.lineTo(-halfLength + 0.5, top);
  shape.quadraticCurveTo(-halfLength, top, -halfLength, top - 0.5);
  shape.closePath();
  return shape;
}

function body(): BufferGeometry {
  const geometry = new ExtrudeGeometry(bodyProfile(), {
    depth: busSize.width - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 6,
  });
  return placed(geometry, [0, 0, -halfWidth + 0.08]);
}

function windows(): BufferGeometry[] {
  const bandLength = busSize.length - 3.4;
  const bandCenter = -0.9;
  return [
    box([bandLength, 1.05, busSize.width + 0.02], [bandCenter, 2.45, 0]),
    box([0.08, 1.35, busSize.width - 0.3], [halfLength - 0.02, 2.25, 0], [0, 0, 0.12]),
    box([0.04, 0.8, busSize.width - 0.4], [-halfLength - 0.01, 2.5, 0]),
  ];
}

/** Two folding doors on the kerb side (+z). */
function doors(): BufferGeometry[] {
  return [3.1, -1.4].flatMap((x) => [
    box([1.15, 2.45, 0.05], [x, 1.62, halfWidth + 0.03]),
    box([0.06, 2.4, 0.07], [x, 1.62, halfWidth + 0.04]),
  ]);
}

/** Window pillars drawn over the band, so it reads as separate panes. */
function pillars(): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  for (let x = -halfLength + 0.9; x < halfLength - 2.4; x += 1.35) {
    pieces.push(box([0.12, 1.07, busSize.width + 0.04], [x, 2.45, 0]));
  }
  pieces.push(box([busSize.length - 0.6, 0.06, busSize.width + 0.04], [0, 1.92, 0]));
  return pieces;
}

function wheels() {
  const tyres: BufferGeometry[] = [];
  const rims: BufferGeometry[] = [];
  for (const x of [halfLength - 2.2, -halfLength + 2.6, -halfLength + 3.7]) {
    for (const side of [-1, 1]) {
      const z = side * (halfWidth - 0.12);
      tyres.push(
        placed(new CylinderGeometry(0.5, 0.5, 0.32, 18), [x, 0.5, z], [Math.PI / 2, 0, 0]),
      );
      rims.push(placed(new CylinderGeometry(0.3, 0.3, 0.34, 12), [x, 0.5, z], [Math.PI / 2, 0, 0]));
    }
  }
  return { tyres, rims };
}

function lights() {
  const front: BufferGeometry[] = [-1, 1].map((side) =>
    box([0.06, 0.18, 0.42], [halfLength + 0.02, 0.85, side * (halfWidth - 0.4)]),
  );
  const rear: BufferGeometry[] = [-1, 1].map((side) =>
    box([0.06, 0.5, 0.16], [-halfLength - 0.02, 1.1, side * (halfWidth - 0.2)]),
  );
  return { front, rear };
}

export const shuttleBusShape = buildOnce(() => {
  const { tyres, rims } = wheels();
  const lamp = lights();
  return weldByMaterial({
    body: [body(), box([3.2, 0.32, 1.6], [-1.5, busSize.height + 0.16, 0]), ...pillars()],
    glass: windows(),
    door: doors(),
    livery: [
      box([busSize.length - 0.5, 0.32, busSize.width + 0.05], [0, 1.45, 0]),
      box([busSize.length - 1.6, 0.06, 1.2], [-0.3, busSize.height + 0.02, 0]),
    ],
    sign: [box([0.06, 0.28, 1.7], [halfLength - 0.15, busSize.height - 0.2, 0])],
    tyre: tyres,
    rim: rims,
    headlight: lamp.front,
    taillight: lamp.rear,
  });
});
