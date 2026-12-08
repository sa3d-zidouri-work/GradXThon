// Plays the judge tour: moves the time machine and the open station step by step, lets each
// station's chapter play, glides down to its 3D scene or panel (and, in the stadium stop,
// presses the button that opens the view), waits while a full-screen show is up, ends on the phone QR and the closing screen, and offers pause, next, previous
// and stop. Feature 46 (judge tour).
// Owner: stream 4 (moments, sharing and offline).
import { useEffect, useState } from "react";
import { bringStationIntoView, isOneColumn } from "@/components/shell/station-view";
import { useDemoScreen } from "@/components/demo/demo-screens";
import { useJourneyStore } from "@/state/journey-store";
import { useLivingModel } from "@/components/moments/living-model/living-model-store";
import { stopWalkWithMe } from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import { glideToScene, isChapterPlaying, isShowOnScreen, pressOnStation } from "./tour-page";
import { SEE_DELAY_SECONDS, type TourStep } from "./tour-steps";

export type TourStatus = "idle" | "playing" | "paused" | "finished";

const TICK_MS = 250;
/** How long the page stays clear of chapters and shows before the glide, so the scene mounts. */
const SCENE_SETTLE_MS = 750;
/** How long the glide keeps looking for a scene or panel before it leaves the page as it is. */
const GLIDE_GIVE_UP_MS = 4000;
/** How long the stadium stop waits for its button while the scene loads. */
const PRESS_GIVE_UP_MS = 9000;

export function useTourPlayer(steps: TourStep[]) {
  const [status, setStatus] = useState<TourStatus>("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const isRunning = status === "playing" || status === "paused";

  // Show the step: the time machine jumps to its moment and its station opens.
  useEffect(() => {
    if (!isRunning) return;
    const step = steps[stepIndex];
    const demo = useDemoScreen.getState();
    // The closing steps show a demo screen over the last station.
    if (step.screen) {
      demo.show(step.screen);
      return;
    }
    demo.close();
    // Views the stadium stop opened (the stadium apart, the walk) end with their step.
    if (useLivingModel.getState().isApart) useLivingModel.getState().setApart(false);
    if (useProcessionClock.getState().riding) stopWalkWithMe();
    const journey = useJourneyStore.getState();
    journey.setSimulatedNow(step.moment);
    journey.selectStation(step.stationId);
    // Each step counts as finished, so its celebration plays as the tour moves on.
    if (stepIndex > 0) journey.completeStation(steps[stepIndex - 1].stationId);
    // Phones show the card under the track, so it is brought into view; wide screens show
    // the track and the card side by side from the top.
    if (isOneColumn()) bringStationIntoView();
    else window.scrollTo({ top: 0, behavior: "smooth" });
    if (step.focus !== "see") return;
    // Glide down once the station's chapter has folded away and the scene that replaces it
    // has had a moment to appear.
    const shownAt = performance.now();
    let clearSince: number | null = null;
    let hasGlided = false;
    const glide = setInterval(() => {
      const now = performance.now();
      const busy = isChapterPlaying() || isShowOnScreen();
      clearSince = busy ? null : (clearSince ?? now);
      if (now - shownAt < SEE_DELAY_SECONDS * 1000 || clearSince === null) return;
      if (now - clearSince < SCENE_SETTLE_MS) return;
      if (!hasGlided) {
        hasGlided = glideToScene() || now - clearSince >= GLIDE_GIVE_UP_MS;
        if (!hasGlided) return;
      }
      // The stadium stop's button appears once the scene has loaded, which the glide starts.
      if (step.press && !pressOnStation(step.press) && now - clearSince < PRESS_GIVE_UP_MS) return;
      clearInterval(glide);
    }, TICK_MS);
    return () => clearInterval(glide);
  }, [isRunning, stepIndex, steps]);

  // Move on when the step's time is up; the clock stops while a full-screen show is up. It
  // counts real time between ticks, so a busy 3D scene that delays the ticks on a slow device
  // does not stretch the step.
  useEffect(() => {
    if (status !== "playing") return;
    let elapsedMs = 0;
    let lastTickAt = performance.now();
    const timer = setInterval(() => {
      const tickAt = performance.now();
      const sinceLastTickMs = tickAt - lastTickAt;
      lastTickAt = tickAt;
      if (!steps[stepIndex].screen && isShowOnScreen()) return;
      elapsedMs += sinceLastTickMs;
      if (elapsedMs < steps[stepIndex].seconds * 1000) return;
      clearInterval(timer);
      if (stepIndex + 1 < steps.length) setStepIndex(stepIndex + 1);
      else setStatus("finished");
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [status, stepIndex, steps]);

  const goTo = (index: number) => setStepIndex(Math.min(Math.max(index, 0), steps.length - 1));
  return {
    status,
    stepIndex,
    stepCount: steps.length,
    step: steps[stepIndex],
    /** Plays from the first step, or from `fromIndex` (the stadium stop shortcut). */
    start: (fromIndex = 0) => {
      setStepIndex(fromIndex);
      setStatus("playing");
    },
    pause: () => setStatus("paused"),
    resume: () => setStatus("playing"),
    // Next on the last step ends the tour, so a paused tour can still finish.
    next: () => (stepIndex + 1 < steps.length ? goTo(stepIndex + 1) : setStatus("finished")),
    previous: () => goTo(stepIndex - 1),
    stop: () => {
      useDemoScreen.getState().close();
      setStatus("idle");
    },
  };
}
