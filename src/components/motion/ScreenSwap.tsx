// Changes whole screens like the presentation changes scenes: the old screen dims into a soft
// blur and lifts away, then the new one fades in and its own pieces arrive in turn. The first
// screen fades in too, so the pieces inside it play their own entrances. Calm (reduced motion
// or easy-read) swaps at once. The wrapper stays the same either way, so turning easy-read on
// or off never restarts the screen underneath.
// Features 1 and 2 (from the start screen into the journey). Owner: motion thread.
"use client";

import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { glide } from "./motion-curves";

const scene = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  leave: { opacity: 0, y: -18, filter: "blur(10px)" },
};

interface ScreenSwapProps {
  /** Which screen is showing; a new key plays the change. */
  screen: string;
  children: ReactNode;
}

export function ScreenSwap({ screen, children }: ScreenSwapProps) {
  const isCalm = useReducedMotionConfig() ?? false;
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screen}
        variants={scene}
        initial="enter"
        animate="center"
        exit="leave"
        transition={isCalm ? { duration: 0 } : { duration: 0.3, ease: glide }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
