// Where each graduate of the line is at any moment of ceremony night, by the organizers' rule:
// seated through the program, then lining up at the start of the route, walking it over the
// stage, and gone once through the exit gate at its end.
// The line moves at the stage pace: place p crosses the stage at the engine's time for p,
// and everyone walks at the engine's line spacing / pace, so the line never bunches or breaks.
// Feature 10. Owner: stream 6 (procession and figures).
import type { GroundPoint } from "@/contracts/data-files";
import { type FigurePose, headingToward } from "@/three/figures/figure-pose";
import type { RoutePath } from "./route-path";

export interface Walker {
  /** Place in line; 0 crosses the stage first. */
  position: number;
  seat: GroundPoint;
}

export interface TimelineInput {
  route: RoutePath;
  /** When a place crosses the stage, epoch ms (from the engine). */
  crossingAt: (position: number) => number;
  /** Walking speed in meters per second. */
  speed: number;
  /** Seated figures face this point: the stage. */
  facing: GroundPoint;
  /** Height of the ground at (x, z), e.g. the stage deck. */
  groundHeight: (x: number, z: number) => number;
}

export interface ProcessionTimeline {
  leavesSeatAt(walker: Walker): number;
  /** When the walker reaches the end of the route and leaves by the exit gate. */
  throughExitGateAt(walker: Walker): number;
  /** Meters along the route at `time`: negative before reaching it, past its length after. */
  routeDistanceAt(walker: Walker, time: number): number;
  /** Writes where the walker is at `time` into `pose`. */
  poseAt(walker: Walker, time: number, pose: FigurePose): void;
}

const gap = (a: GroundPoint, b: GroundPoint) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function createProcessionTimeline(input: TimelineInput): ProcessionTimeline {
  const { route, crossingAt, speed, facing, groundHeight } = input;
  const toStart = (walker: Walker) => gap(walker.seat, route.start);
  const seconds = (meters: number) => (meters / speed) * 1000;

  const routeDistanceAt = (walker: Walker, time: number) =>
    route.stageDistance + (speed * (time - crossingAt(walker.position))) / 1000;

  const moveBetween = (from: GroundPoint, to: GroundPoint, share: number, pose: FigurePose) => {
    pose.x = from[0] + (to[0] - from[0]) * share;
    pose.z = from[1] + (to[1] - from[1]) * share;
    pose.heading = headingToward(...from, ...to);
  };

  const poseAt = (walker: Walker, time: number, pose: FigurePose) => {
    const trip = toStart(walker) + routeDistanceAt(walker, time);
    const beforeRoute = toStart(walker);
    const afterRoute = beforeRoute + route.length;
    const seated = trip <= 0;
    pose.seated = seated;
    pose.visible = trip <= afterRoute;
    pose.walked = seated ? 0 : trip;
    if (seated) {
      [pose.x, pose.z] = walker.seat;
      pose.heading = headingToward(...walker.seat, ...facing);
    } else if (trip < beforeRoute) {
      moveBetween(walker.seat, route.start, trip / beforeRoute, pose);
    } else {
      const point = route.pointAt(trip - beforeRoute);
      [pose.x, pose.z, pose.heading] = [point.x, point.z, point.heading];
    }
    pose.y = seated ? 0 : groundHeight(pose.x, pose.z);
  };

  return {
    leavesSeatAt: (walker) =>
      crossingAt(walker.position) - seconds(toStart(walker) + route.stageDistance),
    throughExitGateAt: (walker) =>
      crossingAt(walker.position) + seconds(route.length - route.stageDistance),
    routeDistanceAt,
    poseAt,
  };
}
