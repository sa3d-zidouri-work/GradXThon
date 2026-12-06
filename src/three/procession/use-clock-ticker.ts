// Moves the procession clock forward on every animation frame while it plays. Used once by
// the procession scene, so the 3D view and the 2D map share one ticking clock.
// Feature 10. Owner: stream 6 (procession and figures).
import { useEffect } from "react";
import { useProcessionClock } from "./procession-clock";

/** Longest step taken at once, so a tab coming back from the background does not jump. */
const maxStepSeconds = 0.1;

export function useClockTicker(): void {
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (moment: number) => {
      const step = Math.min(maxStepSeconds, (moment - last) / 1000);
      last = moment;
      useProcessionClock.getState().advance(step);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
}
