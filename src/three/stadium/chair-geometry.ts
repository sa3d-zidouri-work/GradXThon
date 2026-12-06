// One small folding chair (base, seat and back) merged into a single geometry, so thousands
// of them draw in one instanced call. It faces -x, toward the stage.
// Feature 11. Owner: stream 5 (3D stadium and world).
import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function makeChairGeometry(): BufferGeometry {
  const base = new BoxGeometry(0.34, 0.42, 0.38).translate(0, 0.21, 0);
  const seat = new BoxGeometry(0.44, 0.07, 0.48).translate(0, 0.45, 0);
  const back = new BoxGeometry(0.06, 0.48, 0.48).translate(0.2, 0.72, 0);
  const chair = mergeGeometries([base, seat, back]);
  [base, seat, back].forEach((part) => part.dispose());
  return chair;
}
