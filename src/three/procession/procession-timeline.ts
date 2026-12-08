// Where each graduate of the line is at any moment of ceremony night, by the organizers' rule:
// seated through the program, then out of the chairs by the aisles (way-to-line.ts) to the
// start of the route, lining up there, walking it past the
// stage without stopping, leaving it for their group's exit gate (the engine's exit walk) and
// gone once through it.
// The line moves at the stage pace: place p crosses the stage at the engine's time for p,
// and everyone walks at the engine's line spacing / pace, so the line never bunches or breaks.
// Feature 10. Owner: stream 6 (procession and figures).
import type { GroundPoint } from "@/contracts/data-files";
import type { ExitWalk } from "@/engine";
import { type FigurePose, headingToward } from "@/three/figures/figure-pose";
import type { RoutePath, WalkPath } from "./route-path";

export interface Walker {
  /** Place in line; 0 crosses the stage first. */
  position: number;
  seat: GroundPoint;
  /** From the seat to the start of the route, around the other chairs. */
  wayToLine: WalkPath;
  /** Where this walker's group leaves the route and the exit gate it walks to. */
  exit: ExitWalk;
}

export interface TimelineInput {
  route: RoutePath;
  /** When a place crosses the stage, epoch ms (from the engine). */
  crossingAt: (position: number) => number;
  /** Walking speed in meters per second. */
  speed: number;
  /** Seated figures face this point: the stage. */
  facing: GroundPoint;
}

export interface ProcessionTimeline {
  leavesSeatAt(walker: Walker): number;
  /** When the walker goes out of its group's exit gate. */
  throughExitGateAt(walker: Walker): number;
  /** Meters along the route at `time`: negative before reaching it, past its length after. */
  routeDistanceAt(walker: Walker, time: number): number;
  /** Writes where the walker is at `time` into `pose`. */
  poseAt(walker: Walker, time: number, pose: FigurePose): void;
}

export function createProcessionTimeline(input: TimelineInput): ProcessionTimeline {
  const { route, crossingAt, speed, facing } = input;
  const toStart = (walker: Walker) => walker.wayToLine.length;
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
    const { routeMeters, offRouteMeters, leavePoint, exitPosition } = walker.exit;
    const leavesRoute = beforeRoute + route.stageDistance + routeMeters;
    const seated = trip <= 0;
    pose.seated = seated;
    pose.visible = trip <= leavesRoute + offRouteMeters;
    pose.walked = seated ? 0 : trip;
    if (seated) {
      [pose.x, pose.z] = walker.seat;
      pose.heading = headingToward(...walker.seat, ...facing);
    } else if (trip < beforeRoute) {
      const point = walker.wayToLine.pointAt(trip);
      [pose.x, pose.z, pose.heading] = [point.x, point.z, point.heading];
    } else if (trip <= leavesRoute || offRouteMeters === 0) {
      const point = route.pointAt(trip - beforeRoute);
      [pose.x, pose.z, pose.heading] = [point.x, point.z, point.heading];
    } else {
      moveBetween(leavePoint, exitPosition, Math.min(1, (trip - leavesRoute) / offRouteMeters), pose);
    }
    pose.y = 0;
  };

  return {
    leavesSeatAt: (walker) =>
      crossingAt(walker.position) - seconds(toStart(walker) + route.stageDistance),
    throughExitGateAt: (walker) =>
      crossingAt(walker.position) + seconds(walker.exit.routeMeters + walker.exit.offRouteMeters),
    routeDistanceAt,
    poseAt,
  };
}
