// The procession route as the engine needs it: how far a graduate walks from the stage to the
// exit gate, and how long that takes at the line's walking speed. Organizers' rule (Dec 7):
// after the program, graduates line up, walk the route past the stage and leave by the exit
// gate. Features 14, 22 and 23. Owner: stream 2 (journey engine).
import type { ProcessionFile } from "@/contracts/data-files";

type Point = ProcessionFile["route"][number];

/** Meters between two graduates in the moving line (estimate). With the stage pace from
 *  procession.json it sets the walking speed; the procession view uses the same spacing. */
export const lineSpacingMeters = 1.5;

const gap = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Meters along the route from the stage crossing to its end, the exit gate. */
export function metersFromStageToExit(procession: ProcessionFile): number {
  const { route, stageCrossing } = procession;
  const stageIndex = route.findIndex(
    (point) => point[0] === stageCrossing[0] && point[1] === stageCrossing[1],
  );
  let meters = 0;
  for (let index = Math.max(stageIndex, 0) + 1; index < route.length; index++) {
    meters += gap(route[index - 1], route[index]);
  }
  return meters;
}

/** Milliseconds a graduate walks from the stage to the exit gate. */
export function stageToExitMs(procession: ProcessionFile): number {
  const metersPerSecond = lineSpacingMeters / procession.paceSecondsPerGraduate;
  return Math.round((metersFromStageToExit(procession) / metersPerSecond) * 1000);
}
