// The small pieces that make a frame feel like a film: letterbox bars in the page's deep night
// color that slide in, a gold progress line, the label every AI-made clip carries and the skip
// button, both inside the picture below the top bar, in Arabic or English. Features 33 and 34.
// Owner: stream 8 (chapters and card objects).
"use client";

import { motion } from "motion/react";
import { useT } from "@/i18n/use-t";

/** Each bar takes 8% of the frame; the skip button and the label start just below that. */
export function Letterbox() {
  return (
    <>
      {["top-0", "bottom-0"].map((edge) => (
        <motion.div
          key={edge}
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 ${edge} bg-page-deep`}
          initial={{ height: "0%" }}
          animate={{ height: "8%" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}
    </>
  );
}

/** Fills in the reading direction (right to left in Arabic) over the chapter's length. */
export function ProgressLine({ seconds }: { seconds: number }) {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-0.5 origin-right bg-brand ltr:origin-left"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: seconds, ease: "linear" }}
    />
  );
}

export function AiMadeLabel() {
  const t = useT();
  return (
    <p className="absolute start-3 top-[calc(8%+1rem)] rounded bg-page-deep/70 px-2 py-0.5 text-xs text-ink-quiet">
      {t("chapters.aiMade")}
    </p>
  );
}

/** A 44 px tap target, fully inside the picture, never on the letterbox bar. */
export function SkipButton({ onSkip }: { onSkip: () => void }) {
  const t = useT();
  return (
    <button
      className="absolute end-2 top-[calc(8%+0.25rem)] flex min-h-11 min-w-11 items-center justify-center rounded-full bg-page-deep/70 px-4 text-sm text-ink hover:bg-page-deep/90"
      onClick={onSkip}
    >
      {t("chapters.skip")}
    </button>
  );
}

/** The chapter's words, rising in after the picture settles. */
export function FilmCaption({ kicker, caption }: { kicker?: string; caption: string }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 bottom-[10%] px-5 text-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
    >
      {kicker && <p className="text-sm text-brand">{kicker}</p>}
      <p className="text-2xl font-bold drop-shadow-lg sm:text-4xl">{caption}</p>
    </motion.div>
  );
}
