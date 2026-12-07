// Plays the night film's timeline frame by frame: hands every frame to `draw` (which paints
// the page directly), tells React only when the shot changes or the film ends, and can start
// again from any shot. Part of "your night in a minute". Owner: stream 4 (moments).
"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { frameAt, shotStartsAt, type NightFrame, type NightTimeline } from "./night-timeline";

export function useNightPlayback(timeline: NightTimeline, draw: (frame: NightFrame) => void) {
  const [shotIndex, setShotIndex] = useState(-1);
  const [hasEnded, setHasEnded] = useState(false);
  const [take, setTake] = useState({ fromMs: 0, count: 0 });
  const drawFrame = useEffectEvent(draw);

  useEffect(() => {
    const beganAt = performance.now() - take.fromMs;
    let shownShot: number | null = null;
    let frameId = 0;
    const step = (now: number) => {
      const ms = now - beganAt;
      const frame = frameAt(timeline, ms);
      drawFrame(frame);
      if (frame.shotIndex !== shownShot) {
        shownShot = frame.shotIndex;
        setShotIndex(shownShot);
      }
      if (ms >= timeline.totalMs) return setHasEnded(true);
      frameId = requestAnimationFrame(step);
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [timeline, take]);

  /** Plays from a shot's flight; -1 is the very start. */
  const playFrom = (fromShot: number) => {
    setHasEnded(false);
    setTake((last) => ({ fromMs: shotStartsAt(timeline, fromShot), count: last.count + 1 }));
  };
  return { shotIndex, hasEnded, playFrom };
}
