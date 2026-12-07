// A part of a station card that rises into place the first time it scrolls into view, so a
// long card unfolds as you read it. "iris" opens a 3D scene like a camera shutter instead.
// Calm (reduced motion or easy-read) shows everything at once. Empty parts take no room.
// Features 4 and 7 (the card, its motion). Owner: stream 3 (app shell and cards).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import type { ReactNode } from "react";

const looks = {
  rise: {
    hidden: { opacity: 0, y: 36, scale: 0.97 },
    shown: { opacity: 1, y: 0, scale: 1 },
  },
  iris: {
    hidden: { opacity: 0.3, clipPath: "inset(18% 22% 18% 22% round 2rem)", scale: 0.94 },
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
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: look === "iris" ? 0.9 : 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
