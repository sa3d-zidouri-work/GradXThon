// A part of a station card that settles into place as it nears the screen, so a long card
// unfolds as you read it. "iris" opens a 3D scene like a camera shutter instead. It starts just
// before the part scrolls in and only from a small offset, so a fast scroll never shows an
// empty card or a half-clipped scene. Calm (reduced motion or easy-read) shows everything at
// once. Empty parts take no room. Features 4 and 7 (the card, its motion).
// Owner: stream 3 (app shell and cards).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import type { ReactNode } from "react";

const looks = {
  rise: {
    hidden: { opacity: 0.6, y: 14 },
    shown: { opacity: 1, y: 0 },
  },
  iris: {
    hidden: { opacity: 0.85, clipPath: "inset(4% 5% 4% 5% round 1.5rem)", scale: 0.98 },
    shown: { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 1rem)", scale: 1 },
  },
};

interface RevealProps {
  children: ReactNode;
  look?: keyof typeof looks;
  className?: string;
}

export function Reveal({ children, look = "rise", className = "" }: RevealProps) {
  const isCalm = useReducedMotionConfig();
  return (
    <motion.div
      className={`empty:hidden ${className}`}
      variants={looks[look]}
      initial={isCalm ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px 15% 0px" }}
      transition={{ duration: look === "iris" ? 0.5 : 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
