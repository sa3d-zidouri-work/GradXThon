// Camera shots for the ceremony-night chapters, worked out from what each chapter must show:
// frame a set of ground points from a direction and a height, so the camera always fits the
// graduate's own zone, seat or route whatever their college. Plain math.
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
import type { GroundPoint } from "@/contracts/data-files";
import type { CameraShot, Vec3 } from "@/contracts/scene";

interface FrameOptions {
  /** Where the camera stands, seen from the points: a ground direction [x, z]. */
  from: GroundPoint;
  /** Degrees above the ground the camera looks down from. */
  elevation: number;
  fov?: number;
  /** The smallest radius framed, in meters, so one seat is not filled edge to edge. */
  minRadius?: number;
  /** Room around the points, as a share of their radius. */
  padding?: number;
  /** Height of the point looked at. */
  lookHeight?: number;
}

export function centerOf(points: GroundPoint[]): GroundPoint {
  const sum = points.reduce(([sx, sz], [x, z]) => [sx + x, sz + z], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

export function frameShot(id: string, points: GroundPoint[], options: FrameOptions): CameraShot {
  const { elevation, fov = 42, minRadius = 12, padding = 0.25, lookHeight = 0 } = options;
  const [cx, cz] = centerOf(points);
  const reach = Math.max(minRadius, ...points.map(([x, z]) => Math.hypot(x - cx, z - cz)));
  const distance = (reach * (1 + padding)) / Math.sin(((fov / 2) * Math.PI) / 180);
  const length = Math.hypot(...options.from) || 1;
  const [dx, dz] = [options.from[0] / length, options.from[1] / length];
  const up = (elevation * Math.PI) / 180;
  const position: Vec3 = [
    cx + dx * distance * Math.cos(up),
    lookHeight + distance * Math.sin(up),
    cz + dz * distance * Math.cos(up),
  ];
  return { id, position, target: [cx, lookHeight, cz], fov };
}

/** The ground direction from one point to another, for "stand behind the seat, face the stage". */
export function directionFrom(from: GroundPoint, to: GroundPoint): GroundPoint {
  return [to[0] - from[0], to[1] - from[1]];
}
