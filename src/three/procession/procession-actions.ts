// What the procession's buttons do to its clock: open on the right moment, jump to your
// moment, follow the real time on ceremony night, and start the walk-with-me ride (your walk
// in to your chair, then the march from the moment you stand up) and pick where it watches from.
// Features 10, 14 (view) and 15. Owner: stream 6 (procession and figures).
import { useProcessionClock } from "./procession-clock";
import { processionLook } from "./procession-look";
import type { ProcessionPlan } from "./procession-plan";
import { type CameraView, directedView } from "./ride-views";

/** Your place's walker, or null when the line-up has no place for this profile. */
export function yourWalker(plan: ProcessionPlan) {
  if (!plan.yourPlace) return null;
  const position = plan.yourPlace.position;
  return plan.walkers.find((walker) => walker.position === position) ?? null;
}

export function isDuringProcession(plan: ProcessionPlan, now: number): boolean {
  return now >= plan.window.from && now <= plan.window.to;
}

/** When the stage crossing you care about happens: yours, else the first in line. */
export function yourCrossingAt(plan: ProcessionPlan): number {
  return plan.crossingAt(plan.yourPlace?.position ?? 0);
}

/**
 * Whether your moment is happening on the clock: within a few seconds of your crossing,
 * widened at high speed so the moment stays on screen for about two real seconds.
 */
export function isYourMomentOnStage(plan: ProcessionPlan, time: number, speed: number): boolean {
  if (!plan.yourPlace) return false;
  return Math.abs(time - yourCrossingAt(plan)) <= Math.max(8_000, speed * 2_000);
}

/**
 * Sets the clock up the first time a plan is shown: live during the procession, otherwise
 * a little before your moment, in real time, playing unless the phone asks for reduced motion.
 */
export function openProcessionClock(plan: ProcessionPlan, now: number, reducedMotion: boolean) {
  const clock = useProcessionClock.getState();
  if (clock.setUpFor === plan) return;
  const live = isDuringProcession(plan, now);
  clock.setUp(plan, plan.window, {
    time: live ? now : yourCrossingAt(plan) - processionLook.previewLeadSeconds * 1000,
    speed: 1,
    playing: !reducedMotion,
  });
}

export function jumpToYourMoment(plan: ProcessionPlan) {
  const clock = useProcessionClock.getState();
  clock.seek(yourCrossingAt(plan) - processionLook.previewLeadSeconds * 1000);
  clock.setSpeed(1);
  clock.setPlaying(true);
}

export function followRealTime(now: number) {
  const clock = useProcessionClock.getState();
  clock.seek(now);
  clock.setSpeed(1);
  clock.setPlaying(true);
}

/**
 * Rides along with your figure: in from your arrival gate to your chair while everyone else
 * sits waiting, then on from the moment you stand up, past the stage and out.
 */
export function startWalkWithMe(plan: ProcessionPlan) {
  const walker = yourWalker(plan);
  if (!walker) return;
  const clock = useProcessionClock.getState();
  if (plan.walkIn) {
    clock.seek(plan.window.from);
    clock.setWalkInSeconds(0);
  } else {
    seekToStandUp(plan);
  }
  clock.setSpeed(processionLook.rideSpeed);
  clock.setPlaying(true);
  clock.setRiding(true);
}

function seekToStandUp(plan: ProcessionPlan) {
  const walker = yourWalker(plan);
  if (!walker) return;
  const standUpAt = plan.timeline.leavesSeatAt(walker);
  useProcessionClock.getState().seek(standUpAt - processionLook.rideStandUpLeadSeconds * 1000);
}

/** Once you have walked in and sat a moment, the night moves on to when you stand up. */
export function moveOnAfterWalkIn(plan: ProcessionPlan) {
  const { walkInSeconds } = useProcessionClock.getState();
  if (!plan.walkIn || walkInSeconds === null) return;
  const seatedFor = walkInSeconds - plan.walkIn.length / plan.marchSpeed;
  if (seatedFor > processionLook.rideSeatedSeconds) seekToStandUp(plan);
}

/** The camera the ride watches from at this moment, or null when not riding. */
export function rideCameraView(plan: ProcessionPlan): CameraView | null {
  const { riding, rideView, time } = useProcessionClock.getState();
  if (!riding) return null;
  return rideView === "auto" ? directedView(yourCrossingAt(plan) - time) : rideView;
}

export function stopWalkWithMe() {
  const clock = useProcessionClock.getState();
  clock.setRiding(false);
  clock.setWalkInSeconds(null);
  clock.setSpeed(1);
}
