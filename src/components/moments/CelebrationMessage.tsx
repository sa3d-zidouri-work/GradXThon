// The words of a celebration: a headline that pops in, then fades with the effects.
// In Arabic and English. Feature 8 (celebration per station).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion } from "motion/react";
import { useT } from "@/i18n/use-t";
import type { CelebrationSize } from "./celebration-plan";
import type { CelebrationWords } from "./celebration-message";

const headlineSizes: Record<CelebrationSize, string> = {
  small: "text-2xl",
  big: "text-3xl",
  finale: "text-4xl sm:text-5xl",
};

export function CelebrationMessage({
  words,
  size,
}: {
  words: CelebrationWords;
  size: CelebrationSize;
}) {
  const t = useT();
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="absolute inset-x-4 top-[22%] mx-auto w-fit max-w-md rounded-2xl border border-brand/40 bg-page/80 px-6 py-4 text-center shadow-[0_0_40px_rgba(245,197,66,0.35)] backdrop-blur"
    >
      <p className={`font-bold text-brand ${headlineSizes[size]}`}>{words.headline}</p>
      <p className="mt-1 text-ink">{words.detail}</p>
      {size === "finale" && (
        <p className="mt-2 text-xs text-ink-quiet">{t("moments.fireworksNote")}</p>
      )}
    </motion.div>
  );
}
