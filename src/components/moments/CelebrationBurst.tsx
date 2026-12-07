// One celebration from start to end: the 3D effects (or light 2D confetti on phones without
// WebGL, or none when motion should stay calm), the words, the sound and the vibration.
// It fades out and removes itself, so the 3D layer only lives while it plays.
// Features 8, 19 and 35. Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useDeviceTier } from "@/three/world/device-tier";
import { type CelebrationSize, effectBudget, fireworkBurstTimes } from "./celebration-plan";
import type { CelebrationWords } from "./celebration-message";
import { playCelebrationSound } from "./celebration-sound";
import { CelebrationMessage } from "./CelebrationMessage";
import { FlatConfetti } from "./effects/FlatConfetti";
import { vibrateFor } from "./haptics";
import { isSoundOn } from "./sound-setting";
import { useCalmMotion } from "./use-calm-motion";

const CelebrationScene = dynamic(
  () => import("./effects/CelebrationScene").then((module) => module.CelebrationScene),
  { ssr: false },
);

const FADE_SECONDS = 0.8;
/** Gold and the night-sky white go with every college color. */
const SHARED_COLORS = ["#f5c542", "#ffe08a", "#f3f1ea"];

interface CelebrationBurstProps {
  size: CelebrationSize;
  words: CelebrationWords;
  collegeColor?: string;
  /** Women throw their caps; men wear the ghutra and celebrate without them. */
  throwsCaps: boolean;
  seed: number;
}

export function CelebrationBurst(props: CelebrationBurstProps) {
  const { size, words, collegeColor, throwsCaps, seed } = props;
  const tier = useDeviceTier();
  const colors = useMemo(
    () => (collegeColor ? [collegeColor, ...SHARED_COLORS] : SHARED_COLORS),
    [collegeColor],
  );
  const calmMotion = useCalmMotion();
  const budget = effectBudget(size, tier, throwsCaps);
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    const burstTimes = fireworkBurstTimes(budget.fireworks);
    if (isSoundOn()) {
      playCelebrationSound(size, burstTimes);
      vibrateFor(size, burstTimes);
    }
    const timer = setTimeout(() => setIsOver(true), budget.durationMs);
    return () => clearTimeout(timer);
  }, [size, budget.fireworks, budget.durationMs]);

  if (isOver) return null;
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-40"
      animate={{ opacity: [1, 1, 0] }}
      transition={{
        duration: budget.durationMs / 1000,
        times: [0, 1 - FADE_SECONDS / (budget.durationMs / 1000), 1],
      }}
    >
      {!calmMotion && tier !== "flat" && (
        <CelebrationScene budget={budget} tier={tier} seed={seed} colors={colors} />
      )}
      {!calmMotion && tier === "flat" && (
        <FlatConfetti count={budget.confetti} seed={seed} colors={colors} />
      )}
      <CelebrationMessage words={words} size={size} />
    </motion.div>
  );
}
