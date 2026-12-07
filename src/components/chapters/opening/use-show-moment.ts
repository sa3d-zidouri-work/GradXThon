// The opening's clock for the parts of the screen that change only on a cue (lights, words,
// markers): it re-renders on each cue instead of every frame, while the camera and the
// follow spot read secondsNow() every frame. Feature 34. Owner: stream 8.
"use client";

import { useCallback, useEffect, useState } from "react";
import { showCues } from "./opening-script";

/**
 * startedAt: the performance.now() moment the show started, null while it waits.
 * offset: the show second it starts from (later than 0 when a film already showed the lights).
 */
export function useShowMoment(startedAt: number | null, offset: number) {
  const [lastCue, setLastCue] = useState<number | null>(null);

  useEffect(() => {
    if (startedAt === null) return;
    const timers = showCues
      .filter((cue) => cue > offset)
      .map((cue) =>
        setTimeout(() => setLastCue(cue), startedAt + (cue - offset) * 1000 - performance.now()),
      );
    return () => timers.forEach(clearTimeout);
  }, [startedAt, offset]);

  const secondsNow = useCallback(
    () => (startedAt === null ? offset : offset + (performance.now() - startedAt) / 1000),
    [startedAt, offset],
  );

  return { moment: Math.max(lastCue ?? offset, offset), secondsNow };
}
