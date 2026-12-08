// One small chair merged into a single geometry, so thousands of them draw in one instanced
// call. It faces -x, toward the stage. The detailed chair (full tier) has four legs, a seat
// with a lip and a back that leans on two posts, so seat views close to the chairs look like
// real chairs; the plain one (lite tier) is the cheaper side-frame version.
// Feature 11 (and 12, seat views). Owner: stream 5 (3D stadium and world).
import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Meters: seat height, seat size and how far the back leans (radians). */
const seatHeight = 0.46;
const seatSize = 0.42;
const backLean = 0.14;

function plainChairParts(): BufferGeometry[] {
  return [
    new BoxGeometry(0.4, 0.45, 0.03).translate(0, 0.225, -0.2),
    new BoxGeometry(0.4, 0.45, 0.03).translate(0, 0.225, 0.2),
    new BoxGeometry(0.42, 0.05, 0.44).translate(0, 0.47, 0),
    new BoxGeometry(0.04, 0.4, 0.44).translate(0.2, 0.7, 0),
  ];
}

function detailedChairParts(): BufferGeometry[] {
  const half = seatSize / 2 - 0.03;
  const legs = [-half, half].flatMap((x) =>
    [-half, half].map((z) =>
      new BoxGeometry(0.03, seatHeight, 0.03).translate(x, seatHeight / 2, z),
    ),
  );
  const seat = new BoxGeometry(seatSize, 0.05, seatSize).translate(0, seatHeight, 0);
  const lip = new BoxGeometry(0.04, 0.03, seatSize).translate(
    -seatSize / 2 + 0.02,
    seatHeight - 0.03,
    0,
  );
  const posts = [-half, half].map((z) =>
    new BoxGeometry(0.03, 0.42, 0.03)
      .translate(0, 0.21, 0)
      .rotateZ(-backLean)
      .translate(half, seatHeight, z),
  );
  const back = new BoxGeometry(0.035, 0.24, seatSize - 0.02)
    .translate(0, 0.27, 0)
    .rotateZ(-backLean)
    .translate(half + 0.01, seatHeight, 0);
  return [...legs, seat, lip, ...posts, back];
}

export function makeChairGeometry(detailed = false): BufferGeometry {
  const parts = detailed ? detailedChairParts() : plainChairParts();
  const chair = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return chair;
}
