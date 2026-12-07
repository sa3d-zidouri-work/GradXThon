// Plays the judge tour: moves the time machine and the open station step by step, glides down
// to a station's 3D or map step, and offers pause, next, previous and stop. Feature 46 (judge
// tour). Owner: stream 4 (moments, sharing and offline).
import { useEffect, useState } from "react";
import { sectionAnchor } from "@/components/cards/station-sections";
import { bringStationIntoView, isOneColumn } from "@/components/shell/station-view";
import { useJourneyStore } from "@/state/journey-store";
import { SEE_DELAY_SECONDS, type TourStep } from "./tour-steps";

export type TourStatus = "idle" | "playing" | "paused" | "finished";

/** Room left above the target for the time machine banner at the top of the screen. */
const TOP_GAP_PX = 72;

/**
 * Scrolls down to the station's "see it" step. Wide screens show the whole step (panels and
 * scene); phones, which show one thing at a time, go straight to the 3D scene once it has
 * drawn, so the tour bar does not cover it.
 */
function glideToScene(stationId: string): void {
  const section = document.getElementById(sectionAnchor(stationId, "see"));
  if (!section) return;
  const target = (isOneColumn() && section.querySelector("canvas")) || section;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - TOP_GAP_PX,
    behavior: calm ? "auto" : "smooth",
  });
}

export function useTourPlayer(steps: TourStep[]) {
  const [status, setStatus] = useState<TourStatus>("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const isRunning = status === "playing" || status === "paused";

  // Show the step: the time machine jumps to its moment and its station opens.
  useEffect(() => {
    if (!isRunning) return;
    const step = steps[stepIndex];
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
    const glide = setTimeout(() => glideToScene(step.stationId), SEE_DELAY_SECONDS * 1000);
    return () => clearTimeout(glide);
  }, [isRunning, stepIndex, steps]);

  // Move on when the step's time is up.
  useEffect(() => {
    if (status !== "playing") return;
    const timer = setTimeout(() => {
      if (stepIndex + 1 < steps.length) setStepIndex(stepIndex + 1);
      else setStatus("finished");
    }, steps[stepIndex].seconds * 1000);
    return () => clearTimeout(timer);
  }, [status, stepIndex, steps]);

  const goTo = (index: number) => setStepIndex(Math.min(Math.max(index, 0), steps.length - 1));
  return {
    status,
    stepIndex,
    step: steps[stepIndex],
    start: () => {
      setStepIndex(0);
      setStatus("playing");
    },
    pause: () => setStatus("paused"),
    resume: () => setStatus("playing"),
    next: () => goTo(stepIndex + 1),
    previous: () => goTo(stepIndex - 1),
    stop: () => setStatus("idle"),
  };
}
