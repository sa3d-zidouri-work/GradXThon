// Works out where the camera should stand to see a group of places on the campus: above
// and to the south-east of them, far enough back that all of them fit in view.
// Feature 16. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { CameraShot } from "@/contracts/scene";
import { centerOf } from "./ground-geometry";

/** Unit direction from the target to the camera: south-east of it, about 45° up. */
const viewDirection = [0.42, 0.7, 0.58];
const smallestRadius = 45;
const margin = 1.15;

export function cameraShotFor(points: GroundPoint[], fov: number, id: string): CameraShot {
  const [centerX, centerZ] = centerOf(points);
  const radius = Math.max(
    smallestRadius,
    ...points.map(([x, z]) => Math.hypot(x - centerX, z - centerZ)),
  );
  const distance = (radius * margin) / Math.tan(((fov / 2) * Math.PI) / 180);
  const [dx, dy, dz] = viewDirection;
  return {
    id,
    fov,
    target: [centerX, 0, centerZ],
    position: [centerX + dx * distance, dy * distance, centerZ + dz * distance],
  };
}
