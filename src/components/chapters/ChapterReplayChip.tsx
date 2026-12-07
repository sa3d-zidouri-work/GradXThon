// The slim chip a station's chapter rests in once it has played (or when it may not start by
// itself): one tap plays it again. It fades in under the film as the film folds into it. Its
// words are in Arabic or English.
// Feature 33. Owner: stream 8 (chapters and card objects).
"use client";

import { motion } from "motion/react";
import { useT } from "@/i18n/use-t";

interface ChapterReplayChipProps {
  caption: string;
  hasSeen: boolean;
  /** True when the chip takes over from a folding film; false when the station opens on it. */
  fadesIn: boolean;
  onReplay: () => void;
}

export function ChapterReplayChip({ caption, hasSeen, fadesIn, onReplay }: ChapterReplayChipProps) {
  const t = useT();
  return (
    <motion.button
      className="flex shrink-0 items-center gap-2 self-start rounded-full border border-line px-4 py-1.5 text-sm text-ink-quiet pointer-coarse:min-h-11 hover:border-brand hover:text-ink"
      initial={fadesIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.15, duration: 0.35 }}
      onClick={onReplay}
    >
      <span aria-hidden className="text-brand">
        ▶
      </span>
      {t(hasSeen ? "chapters.replayScene" : "chapters.watchScene", { caption })}
    </motion.button>
  );
}
