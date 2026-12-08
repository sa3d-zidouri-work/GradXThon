// Sound and vibration for the opening (the music, the floodlights and the cheer, with no
// spoken voice): readied the moment the opening appears (right after the tap that opened the
// journey, which is what lets phones play sound), started with the show, silenced when the
// opening closes.
// Feature 34 (and 35, sound and haptics). Owner: stream 8 (chapters and card objects).
"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { openingCues } from "./opening-script";
import { prepareOpeningSound, type OpeningSound } from "./opening-sound";

const vibrate = (pattern: number | number[]) => navigator.vibrate?.(pattern);

/** Returns start(fromSecond), to call when the show starts. */
export function useOpeningAudio() {
  const sound = useRef<OpeningSound | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useLayoutEffect(() => {
    sound.current = prepareOpeningSound();
    const pending = timers.current;
    return () => {
      sound.current?.stop();
      sound.current = null;
      pending.forEach(clearTimeout);
    };
  }, []);

  return useCallback((fromSecond: number) => {
    sound.current?.play(fromSecond);
    const later = (cue: number, action: () => void) => {
      if (cue >= fromSecond) timers.current.push(setTimeout(action, (cue - fromSecond) * 1000));
    };
    openingCues.mastsOn.forEach((cue) => later(cue, () => vibrate(25)));
    later(openingCues.seatFound, () => vibrate([40, 60, 90]));
  }, []);
}
