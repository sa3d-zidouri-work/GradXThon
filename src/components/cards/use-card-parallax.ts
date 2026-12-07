// Depth for a station card while the page scrolls: the college glow behind the title drifts
// slower than the text and the 3D object floats against it, so the card reads in layers.
// Calm (reduced motion or easy-read) keeps everything still.
// Features 4 and 7 (the card, its motion). Owner: stream 3 (app shell and cards).
"use client";

import { useReducedMotionConfig, useScroll, useTransform } from "motion/react";
import type { RefObject } from "react";

export function useCardParallax(card: RefObject<HTMLElement | null>) {
  const isCalm = useReducedMotionConfig();
  const { scrollYProgress } = useScroll({ target: card, offset: ["start end", "end start"] });
  const glowY = useTransform(scrollYProgress, [0, 1], isCalm ? [0, 0] : [-60, 90]);
  const objectY = useTransform(scrollYProgress, [0, 0.5, 1], isCalm ? [0, 0, 0] : [36, 0, -48]);
  const objectTurn = useTransform(scrollYProgress, [0, 1], isCalm ? [0, 0] : [-8, 8]);
  return { glowY, objectY, objectTurn };
}
