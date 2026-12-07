// The presentation's "context switch": four thin lines of gold light race across a new station
// card in the direction of travel, one just behind the other, and fade as they slow. Drawn
// over the card, never catching a tap. Callers leave it out when motion is calm.
// Feature 5 (moving between stations). Owner: motion thread.
"use client";

import { motion } from "motion/react";
import { sweepEase } from "./motion-curves";

/** Where each line crosses the card, from the top. */
const lines = ["14%", "36%", "61%", "83%"];

/** direction 1: the new card came from the left, so the light travels left to right. */
export function SwitchStreaks({ direction }: { direction: number }) {
  const towardRight = direction > 0;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {lines.map((top, index) => (
        <motion.span
          key={top}
          className={`absolute h-0.5 w-3/5 rounded-full from-transparent to-gold ${
            towardRight ? "bg-linear-to-r" : "bg-linear-to-l"
          }`}
          style={{ top, left: 0 }}
          initial={{ x: towardRight ? "-100%" : "170%", opacity: 0.85 }}
          animate={{ x: towardRight ? "170%" : "-100%", opacity: 0 }}
          transition={{ duration: 0.75, ease: sweepEase, delay: 0.12 + index * 0.06 }}
        />
      ))}
    </div>
  );
}
