// A part of a station card that arrives as it nears the screen, so a long card unfolds as you
// read it: it rises out of a soft blur, in turn with the parts beside it, like the lines of a
// presentation slide. "iris" opens a 3D scene like a camera shutter instead. It starts just
// before the part scrolls in, so a fast scroll never shows an empty card. Calm (reduced motion
// or easy-read) shows everything at once. Empty parts take no room.
// Features 4 and 7 (the card, its motion). Owner: stream 3 (app shell and cards); the motion
// comes from src/components/motion.
"use client";

import { useReducedMotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { arrivalStartStyle, useArrival, type ArrivalLook } from "@/components/motion/use-arrival";

interface RevealProps {
  children: ReactNode;
  look?: ArrivalLook;
  className?: string;
}

export function Reveal({ children, look = "rise", className = "" }: RevealProps) {
  const isCalm = useReducedMotionConfig() ?? false;
  const block = useArrival<HTMLDivElement>(look, isCalm);
  return (
    <div
      ref={block}
      className={`empty:hidden ${className}`}
      style={arrivalStartStyle(look, isCalm)}
    >
      {children}
    </div>
  );
}
