// One small folding chair (two side frames, seat and back) merged into a single geometry, so
// thousands of them draw in one instanced call. It faces -x, toward the stage.
// Feature 11. Owner: stream 5 (3D stadium and world).
import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function makeChairGeometry(): BufferGeometry {
  const parts = [
    new BoxGeometry(0.4, 0.45, 0.03).translate(0, 0.225, -0.2),
    new BoxGeometry(0.4, 0.45, 0.03).translate(0, 0.225, 0.2),
    new BoxGeometry(0.42, 0.05, 0.44).translate(0, 0.47, 0),
    new BoxGeometry(0.04, 0.4, 0.44).translate(0.2, 0.7, 0),
  ];
  const chair = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return chair;
}
