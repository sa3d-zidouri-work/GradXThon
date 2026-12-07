// What the procession's buttons do to its clock: open on the right moment, jump to your
// moment, follow the real time on ceremony night, and start the walk-with-me ride.
// Features 10, 14 (view) and 15. Owner: stream 6 (procession and figures).
import { useProcessionClock } from "./procession-clock";
import { processionLook } from "./procession-look";
import type { ProcessionPlan } from "./procession-plan";

const previewSpeed = 10;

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
 * a minute before your moment, playing unless the phone asks for reduced motion.
 */
export function openProcessionClock(plan: ProcessionPlan, now: number, reducedMotion: boolean) {
  const clock = useProcessionClock.getState();
  if (clock.setUpFor === plan) return;
  const live = isDuringProcession(plan, now);
  clock.setUp(plan, plan.window, {
    time: live ? now : yourCrossingAt(plan) - processionLook.previewLeadSeconds * 1000,
    speed: live ? 1 : previewSpeed,
    playing: !reducedMotion,
  });
}

export function jumpToYourMoment(plan: ProcessionPlan) {
  const clock = useProcessionClock.getState();
  clock.seek(yourCrossingAt(plan) - processionLook.previewLeadSeconds * 1000);
  clock.setSpeed(previewSpeed);
  clock.setPlaying(true);
}

export function followRealTime(now: number) {
  const clock = useProcessionClock.getState();
  clock.seek(now);
  clock.setSpeed(1);
  clock.setPlaying(true);
}

/** Rides along with your figure from your seat, past the stage and out of the exit gate. */
export function startWalkWithMe(plan: ProcessionPlan) {
  const walker = yourWalker(plan);
  if (!walker) return;
  const leaves = plan.timeline.leavesSeatAt(walker);
  const out = plan.timeline.throughExitGateAt(walker);
  const clock = useProcessionClock.getState();
  clock.seek(leaves);
  clock.setSpeed((out - leaves) / 1000 / processionLook.rideSeconds);
  clock.setPlaying(true);
  clock.setRiding(true);
}

export function stopWalkWithMe() {
  const clock = useProcessionClock.getState();
  clock.setRiding(false);
  clock.setSpeed(previewSpeed);
}
