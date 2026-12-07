// Walk mode's camera: eye-level stops every few meters along a walking path, each looking a
// little way ahead, so stepping through them feels like walking the route. Inside the
// stadium the eye rides above the bowl (bank, walkway, rows): each stop stands above the
// highest ground from one stop behind it to three stops ahead, so the camera climbs while
// the grass bank is still far off, and its glide between stops never cuts through the bank
// or the stands. It rises as much again, to look over the rim onto the field, and while
// above the rim it looks at the end of the walk: your seat.
// Feature 18. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { CameraShot } from "@/contracts/scene";
import { standsTopHeight } from "@/three/stadium/stadium-shape";
import { pathLength, pointAlongPath } from "./ground-geometry";
import { stadiumGroundHeight } from "./stadium-ground";

type Point3 = [number, number, number];

const eyeHeight = 1.7;
const metersBetweenStops = 18;
const metersLookingAhead = 15;
const walkingFov = 62;
/** Over the bowl the eye rises this many extra meters per meter of bowl, to see over the rim. */
const liftPerMeterOfBowl = 1;
/** How often the ground is sampled when looking for the highest step (under a row's depth). */
const metersPerSample = 0.5;

/** How many stops before the stadium's bank the camera starts to climb. */
const stopsToClimbAhead = 3;

/** The highest ground along the path from one stop before this distance to a climb ahead. */
function highestGroundNear(path: GroundPoint[], at: number, length: number): number {
  const from = Math.max(at - metersBetweenStops, 0);
  const to = Math.min(at + stopsToClimbAhead * metersBetweenStops, length);
  let highest = stadiumGroundHeight(pointAlongPath(path, to).point);
  for (let distance = from; distance < to; distance += metersPerSample) {
    highest = Math.max(highest, stadiumGroundHeight(pointAlongPath(path, distance).point));
  }
  return highest;
}

/**
 * A look-ahead's distance from the eye toward a far place: the camera faces the place, and
 * its target stays as near as on the other stops, so the glide between stops stays smooth.
 */
function lookToward(eye: Point3, place: Point3): Point3 {
  const offset = place.map((value, axis) => value - eye[axis]);
  const scale = metersLookingAhead / (Math.hypot(...offset) || 1);
  return [0, 1, 2].map((axis) => eye[axis] + offset[axis] * scale) as Point3;
}

export function walkStops(path: GroundPoint[]): CameraShot[] {
  const length = pathLength(path);
  if (length === 0) return [];
  const count = Math.ceil(length / metersBetweenStops) + 1;
  const [endX, endZ] = path[path.length - 1];
  const seat: Point3 = [endX, eyeHeight - 0.2, endZ];
  return Array.from({ length: count }, (_, index) => {
    const distance = (index / (count - 1)) * length;
    const { point, heading } = pointAlongPath(path, distance);
    const [x, z] = point;
    const ahead = Math.min(distance + metersLookingAhead, length);
    const bowl = highestGroundNear(path, distance, length);
    const eye: Point3 = [x, eyeHeight + bowl * (1 + liftPerMeterOfBowl), z];
    const aheadEye = eyeHeight + highestGroundNear(path, ahead, length);
    const lookingAhead: Point3 = [
      x + Math.cos(heading) * metersLookingAhead,
      aheadEye - 0.2,
      z - Math.sin(heading) * metersLookingAhead,
    ];
    return {
      id: `walk-${index}`,
      fov: walkingFov,
      position: eye,
      target: bowl >= standsTopHeight ? lookToward(eye, seat) : lookingAhead,
    };
  });
}
