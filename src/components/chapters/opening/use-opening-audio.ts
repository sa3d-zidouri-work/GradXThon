// Sound, voice and vibration for the opening, following the sound setting the graduate chose:
// readied the moment the opening appears (right after the tap that opened the journey, which
// is what lets phones play sound), started with the show, silenced when the opening closes.
// Feature 34 (and 35, sound and haptics). Owner: stream 8 (chapters and card objects).
"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { isSoundOn } from "@/components/moments/sound-setting";
import type { Language } from "@/i18n/language";
import { openingCues } from "./opening-script";
import { prepareOpeningSound, type OpeningSound } from "./opening-sound";
import { hushVoice, sayWelcome, wakeVoice } from "./opening-voice";

const vibrate = (pattern: number | number[]) => navigator.vibrate?.(pattern);

/** Returns start(fromSecond), to call when the show starts. The voice speaks the language. */
export function useOpeningAudio(spoken: string, language: Language) {
  const sound = useRef<OpeningSound | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useLayoutEffect(() => {
    if (!isSoundOn()) return;
    sound.current = prepareOpeningSound();
    wakeVoice();
    const pending = timers.current;
    return () => {
      sound.current?.stop();
      sound.current = null;
      pending.forEach(clearTimeout);
      hushVoice();
    };
  }, []);

  return useCallback(
    (fromSecond: number) => {
      if (!isSoundOn()) return;
      sound.current?.play(fromSecond);
      const later = (cue: number, action: () => void) => {
        if (cue >= fromSecond) timers.current.push(setTimeout(action, (cue - fromSecond) * 1000));
      };
      openingCues.mastsOn.forEach((cue) => later(cue, () => vibrate(25)));
      later(openingCues.seatFound, () => vibrate([40, 60, 90]));
      later(openingCues.seatFound + 0.7, () => sayWelcome(spoken, language));
    },
    [spoken, language],
  );
}
