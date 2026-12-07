// What the procession clock does on each ceremony-night chapter: everyone seated before the
// march, the march playing from a minute before your turn, and your stage moment in real time.
// Features 10 and 15. Owner: stream 6 (procession and figures).
import type { ChapterId } from "@/components/ceremony/ceremony-chapters";
import {
  jumpToYourMoment,
  stopWalkWithMe,
  yourCrossingAt,
} from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import type { ProcessionPlan } from "@/three/procession/procession-plan";

/** Seconds of your moment shown before you reach the middle of the stage. */
const momentLeadSeconds = 7;

export function setClockForChapter(
  plan: ProcessionPlan,
  chapter: ChapterId,
  reducedMotion: boolean,
) {
  const clock = useProcessionClock.getState();
  if (clock.setUpFor !== plan) {
    clock.setUp(plan, plan.window, { time: plan.window.from, speed: 1, playing: false });
  }
  if (clock.riding) stopWalkWithMe();
  if (chapter === "march") {
    jumpToYourMoment(plan);
    if (reducedMotion) clock.setPlaying(false);
    return;
  }
  if (chapter === "moment") {
    clock.seek(yourCrossingAt(plan) - momentLeadSeconds * 1000);
    clock.setSpeed(1);
    clock.setPlaying(!reducedMotion);
    return;
  }
  clock.seek(plan.window.from);
  clock.setPlaying(false);
}

/** Back to the start of the moment, so the graduate can watch it again. */
export function replayYourMoment(plan: ProcessionPlan) {
  const clock = useProcessionClock.getState();
  clock.seek(yourCrossingAt(plan) - momentLeadSeconds * 1000);
  clock.setSpeed(1);
  clock.setPlaying(true);
}
