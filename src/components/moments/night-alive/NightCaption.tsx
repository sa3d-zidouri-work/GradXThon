// The living night's chapter captions: as the clock passes each of the engine's marks
// (gates open, the start, the procession, the graduate's own moment, the exit, the last
// bus), a line rises over the world for a few real seconds, the graduate's own in gold.
// Derived from the moment alone, so scrubbing back shows it again. In Arabic and English.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "@/i18n/use-t";
import { nightAliveWords } from "./night-alive-text";
import type { NightClock } from "./night-clock";
import type { NightWindow } from "./night-window";

interface NightCaptionProps {
  window: NightWindow;
  clock: NightClock;
  moment: number;
  firstName: string | null;
}

/** Real seconds a caption stays up at the speed the night plays when it appears. */
const captionSeconds = 3.5;

export function NightCaption({ window, clock, moment, firstName }: NightCaptionProps) {
  const mark = window.marks.findLast((each) => each.at <= moment);
  const isUp = mark && moment - mark.at < clock.speedAt(mark.at) * captionSeconds * 1000;
  const isYours = mark?.id === "your-moment";
  const text = nightAliveWords(useLanguage());
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[22%] flex justify-center px-6">
      <AnimatePresence mode="wait">
        {isUp && (
          <motion.p
            key={mark.id}
            initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.6 }}
            className={`text-center text-3xl font-bold drop-shadow-[0_2px_18px_rgb(0_0_0/0.8)] sm:text-5xl ${
              isYours ? "text-gold" : "text-white"
            }`}
          >
            {text.caption(mark.id, firstName)}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
