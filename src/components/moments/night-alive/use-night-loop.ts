// Runs the living night's clock with the screen: every animation frame it moves the clock on
// and hands the moment to the page (the clock face and the scrubber, through refs), and a
// few times a second it tells React the moment, so the counts and the graduate's line
// follow without repainting the page sixty times a second.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { NightClock } from "./night-clock";

/** How often React hears the moment, in milliseconds. */
const reactEveryMs = 250;

export function useNightLoop(clock: NightClock, onFrame: (moment: number) => void) {
  const [shown, setShown] = useState({ moment: clock.moment, isPlaying: clock.isPlaying });
  const frame = useEffectEvent((moment: number) => onFrame(moment));

  useEffect(() => {
    let last = performance.now();
    let lastTold = 0;
    let request = 0;
    const tick = (now: number) => {
      clock.advance(Math.min(now - last, 100));
      last = now;
      frame(clock.moment);
      if (now - lastTold > reactEveryMs) {
        lastTold = now;
        setShown({ moment: clock.moment, isPlaying: clock.isPlaying });
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [clock]);

  /** Tells React at once, after a tap on play, pause or the scrubber. */
  const refresh = () => setShown({ moment: clock.moment, isPlaying: clock.isPlaying });
  return { ...shown, refresh };
}
