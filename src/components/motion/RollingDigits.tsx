// A number whose digits roll when they change: the old digit lifts away into a soft blur and
// the new one rises in from below, like the ticking counters of the presentation. Only the
// digits that change move, and they stay in reading order on the right-to-left page. Calm
// (reduced motion or easy-read) swaps them in place.
// Feature 6 (countdown to the ceremony). Owner: motion thread.
"use client";

import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { glide } from "./motion-curves";

const roll = {
  enter: { y: "65%", opacity: 0, filter: "blur(3px)" },
  center: { y: "0%", opacity: 1, filter: "blur(0px)" },
  leave: { y: "-65%", opacity: 0, filter: "blur(3px)" },
};

export function RollingDigits({ value }: { value: string }) {
  const isCalm = useReducedMotionConfig() ?? false;
  if (isCalm) return value;

  return (
    <span dir="ltr" className="inline-flex">
      {[...value].map((digit, place) => (
        <span key={place} className="relative inline-flex justify-center">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={digit}
              className="inline-block"
              variants={roll}
              initial="enter"
              animate="center"
              exit="leave"
              transition={{ duration: 0.5, ease: glide }}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
