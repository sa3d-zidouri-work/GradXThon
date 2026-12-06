// Walk mode's camera: eye-level stops every few meters along a walking path, each looking a
// little way ahead, so stepping through them feels like walking the route.
// Feature 18. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { CameraShot } from "@/contracts/scene";
import { pathLength, pointAlongPath } from "./ground-geometry";

const eyeHeight = 1.7;
const metersBetweenStops = 18;
const metersLookingAhead = 15;
const walkingFov = 62;

export function walkStops(path: GroundPoint[]): CameraShot[] {
  const length = pathLength(path);
  if (length === 0) return [];
  const count = Math.ceil(length / metersBetweenStops) + 1;
  return Array.from({ length: count }, (_, index) => {
    const { point, heading } = pointAlongPath(path, (index / (count - 1)) * length);
    const [x, z] = point;
    return {
      id: `walk-${index}`,
      fov: walkingFov,
      position: [x, eyeHeight, z],
      target: [
        x + Math.cos(heading) * metersLookingAhead,
        eyeHeight - 0.2,
        z - Math.sin(heading) * metersLookingAhead,
      ],
    };
  });
}
