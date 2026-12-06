// The graduation cap shape for the cap toss: a flat square board on a round skull, and a
// separate tassel so it can take the college color. Feature 19 (cap toss and fireworks).
// Owner: stream 4 (moments, sharing and offline).
import { BoxGeometry, BufferGeometry, CylinderGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** The board and the skull, merged into one shape, about 1.4 m wide. */
export function makeCapBodyGeometry(): BufferGeometry {
  const board = new BoxGeometry(1.4, 0.07, 1.4);
  const skull = new CylinderGeometry(0.46, 0.5, 0.42, 14, 1, true).translate(0, -0.24, 0);
  const button = new CylinderGeometry(0.07, 0.07, 0.05, 8).translate(0, 0.06, 0);
  const body = mergeGeometries([board.toNonIndexed(), skull.toNonIndexed(), button.toNonIndexed()]);
  [board, skull, button].forEach((part) => part.dispose());
  return body;
}

/** The tassel: a thin cord from the button to one corner, hanging over the edge. */
export function makeTasselGeometry(): BufferGeometry {
  const cord = new BoxGeometry(0.05, 0.04, 0.95).rotateY(Math.PI / 4).translate(0.33, 0.08, 0.33);
  const hanging = new BoxGeometry(0.09, 0.42, 0.09).translate(0.66, -0.15, 0.66);
  const tassel = mergeGeometries([cord.toNonIndexed(), hanging.toNonIndexed()]);
  [cord, hanging].forEach((part) => part.dispose());
  return tassel;
}
