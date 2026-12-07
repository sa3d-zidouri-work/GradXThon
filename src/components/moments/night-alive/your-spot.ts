// Where the graduate is at one moment of the living night, what they are doing, and how far
// along their gold route they have come. During the march it asks the procession timeline
// (stream 6), so their figure crosses the stage at the second the engine gives.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive" (features 10,
// 14, 18 to 24). Owner: stream 4 (moments, sharing and offline).
import { createFigurePose, type FigurePose } from "@/three/figures/figure-pose";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import { placeOnTrack, type TrackSpot } from "./path-track";
import type { YourActivity, YourLeg, YourRoute } from "./your-route";

export interface YourSpot extends TrackSpot {
  /** Height of the feet: up on the stage deck while crossing it. */
  y: number;
  /** null before the night reaches the graduate's first leg. */
  activity: YourActivity | "on-stage" | null;
  seated: boolean;
  /** Meters walked so far, for the step motion. */
  walked: number;
  /** Meters along the whole gold route. */
  routeWalked: number;
}

export function newYourSpot(): YourSpot {
  return { x: 0, z: 0, heading: 0, y: 0, activity: null, seated: false, walked: 0, routeWalked: 0 };
}

/** Seconds either side of the stage crossing that count as "on the stage now". */
const onStageSeconds = 6;
const pose: FigurePose = createFigurePose();

function currentLeg(route: YourRoute, moment: number): YourLeg | null {
  let found: YourLeg | null = null;
  for (const leg of route.legs) if (moment >= leg.startsAt) found = leg;
  return found;
}

export function placeYou(
  route: YourRoute,
  procession: ProcessionPlan,
  moment: number,
  spot: YourSpot,
): YourSpot {
  const leg = currentLeg(route, moment);
  spot.activity = leg?.activity ?? null;
  spot.seated = leg?.activity === "seated";
  spot.y = 0;
  if (!leg) {
    placeOnTrack(route.legs[0].track, 0, spot);
    spot.routeWalked = 0;
    return spot;
  }
  if (leg.activity === "marching") {
    const walker = procession.walkers[route.walkerIndex];
    procession.timeline.poseAt(walker, moment, pose);
    [spot.x, spot.y, spot.z, spot.heading] = [pose.x, pose.y, pose.z, pose.heading];
    spot.walked = pose.walked;
    const toRouteStart = leg.track.marks[1] ?? 0;
    const along = toRouteStart + procession.timeline.routeDistanceAt(walker, moment);
    spot.routeWalked = leg.routeFrom + Math.min(Math.max(along, 0), leg.track.length);
    const fromCrossing = Math.abs(moment - procession.crossingAt(walker.position)) / 1000;
    if (fromCrossing < onStageSeconds) spot.activity = "on-stage";
    return spot;
  }
  const span = leg.endsAt - leg.startsAt;
  const share =
    !Number.isFinite(span) || span <= 0 ? 1 : Math.min((moment - leg.startsAt) / span, 1);
  const heading = spot.heading;
  placeOnTrack(leg.track, share * leg.track.length, spot);
  if (leg.track.points.length < 2) spot.heading = heading;
  spot.walked = leg.routeFrom + share * leg.track.length;
  spot.routeWalked = spot.walked;
  return spot;
}
