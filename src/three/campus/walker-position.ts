// Where one exit walker is at a moment of the simulation: not out yet, walking, posing for
// photos at the meeting point, waiting in the queue at the bus stop, or gone on a bus.
// Feature 23. Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import { photoMinutes } from "@/components/exit/exit-waves";
import { minute, walkingMetersPerSecond, type ExitWalker } from "./exit-simulation";
import { pointAlongPath } from "./ground-geometry";

export type WalkerState = "inside" | "walking" | "waiting" | "gone";

export function walkerState(walker: ExitWalker, moment: number): WalkerState {
  if (moment < walker.leaveAt) return "inside";
  if (moment < walker.reachStopAt) return "walking";
  if (moment < walker.boardAt) return "waiting";
  return "gone";
}

/** Distance walked along the path, holding still at the meeting point for the photos. */
function distanceWalked(walker: ExitWalker, moment: number): number {
  const metersPerMs = walkingMetersPerSecond / 1000;
  const reachMeetingAt = walker.leaveAt + walker.meetingDistance / metersPerMs;
  const leaveMeetingAt = reachMeetingAt + photoMinutes * minute;
  if (moment < reachMeetingAt) return (moment - walker.leaveAt) * metersPerMs;
  if (moment < leaveMeetingAt) return walker.meetingDistance;
  return Math.min(walker.meetingDistance + (moment - leaveMeetingAt) * metersPerMs, walker.length);
}

/** A walker's spot on the path, nudged sideways a little so the crowd has some width. */
export function walkingSpot(walker: ExitWalker, moment: number, lane: number): GroundPoint {
  const { point, heading } = pointAlongPath(walker.path, distanceWalked(walker, moment));
  return [point[0] + Math.sin(heading) * lane, point[1] + Math.cos(heading) * lane];
}

/** The k-th person waiting at a stop stands on a sunflower spiral around it. */
export function queueSpot(stop: GroundPoint, placeInQueue: number): GroundPoint {
  const angle = placeInQueue * 2.39996;
  const radius = 2.2 * Math.sqrt(placeInQueue + 1);
  return [stop[0] + Math.cos(angle) * radius, stop[1] + Math.sin(angle) * radius];
}
