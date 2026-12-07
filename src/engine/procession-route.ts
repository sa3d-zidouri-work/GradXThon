// The procession route as the engine needs it: where each group leaves the route for its own
// stadium exit, how far that is from the stage, and how long it takes at the line's walking
// speed. Organizers' files: the seating CAD draws the men's exit path ("مسار خروج الطلاب")
// leaving the west side just south of the stage and the women's ("مسار خروج الطالبات") at the
// south-east tunnel; the ceremony doc (p. 3) sends men toward Parking 60 and women toward
// Building 54. Features 14, 22 and 23. Owner: stream 2 (journey engine).
import type { ProcessionFile } from "@/contracts/data-files";

type Point = ProcessionFile["route"][number];

/** Meters between two graduates in the moving line (estimate). With the stage pace from
 *  procession.json it sets the walking speed; the procession view uses the same spacing. */
export const lineSpacingMeters = 1.5;

/** How a group leaves the procession for its exit gate. */
export interface ExitWalk {
  /** Meters along the route from the stage crossing to where the group leaves it. */
  routeMeters: number;
  leavePoint: Point;
  exitPosition: Point;
  /** Meters walked straight from the route to the exit gate. */
  offRouteMeters: number;
}

const gap = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The route from the stage crossing (a route point) to its end. */
function routeAfterStage({ route, stageCrossing }: ProcessionFile): Point[] {
  const stageIndex = route.findIndex(
    (point) => point[0] === stageCrossing[0] && point[1] === stageCrossing[1],
  );
  return route.slice(Math.max(stageIndex, 0));
}

/** After the stage, a group walks the route to the point closest to its exit, then straight
 *  to the exit. An exit at the route's end leaves by the end. */
export function getExitWalk(procession: ProcessionFile, exitPosition: Point): ExitWalk {
  const after = routeAfterStage(procession);
  let best = { offRouteMeters: Infinity, routeMeters: 0, leavePoint: after[0] };
  let walked = 0;
  for (let index = 1; index < after.length; index++) {
    const [from, to] = [after[index - 1], after[index]];
    const length = gap(from, to);
    const along =
      ((exitPosition[0] - from[0]) * (to[0] - from[0]) +
        (exitPosition[1] - from[1]) * (to[1] - from[1])) /
      (length * length || 1);
    const share = Math.min(1, Math.max(0, along));
    const point: Point = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
    const offRoute = gap(point, exitPosition);
    if (offRoute < best.offRouteMeters - 1e-6) {
      best = { offRouteMeters: offRoute, routeMeters: walked + share * length, leavePoint: point };
    }
    walked += length;
  }
  return { ...best, exitPosition };
}

/** The line's walking speed in meters per second. */
export function walkingSpeed(procession: ProcessionFile): number {
  return lineSpacingMeters / procession.paceSecondsPerGraduate;
}

/** Milliseconds a graduate walks from the stage to this exit gate (default: the route's end). */
export function stageToExitMs(
  procession: ProcessionFile,
  exitPosition: Point = procession.route[procession.route.length - 1],
): number {
  const walk = getExitWalk(procession, exitPosition);
  const meters = walk.routeMeters + walk.offRouteMeters;
  return Math.round((meters / walkingSpeed(procession)) * 1000);
}
