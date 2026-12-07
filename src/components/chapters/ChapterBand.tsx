// A station's cinematic chapter above its card: it plays once by itself, can be skipped,
// then folds into a slim bar with a replay button. Feature 33.
// Owner: stream 8 (chapters and card objects).
"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { useT } from "@/i18n/use-t";
import { hasSeenChapter, useChapterMemory } from "./chapter-memory";
import { initialChapterMode, type Chapter } from "./chapter-plan";
import { ChapterScreen } from "./ChapterScreen";
import { AiMadeLabel, FilmCaption, Letterbox, ProgressLine } from "./FilmDecor";

interface ChapterBandProps {
  chapter: Chapter;
  /** The station's number in the journey, shown above the caption. */
  stationOrder: number | null;
  tier: DeviceTier;
  mayAutoplay: boolean;
}

export function ChapterBand({ chapter, stationOrder, tier, mayAutoplay }: ChapterBandProps) {
  const [mode, setMode] = useState(() =>
    initialChapterMode({ hasSeen: hasSeenChapter(chapter.stationId), mayAutoplay }),
  );
  const t = useT();
  const markSeen = useChapterMemory((memory) => memory.markSeen);
  const hasSeen = useChapterMemory((memory) => memory.seenIds.includes(chapter.stationId));
  const finish = () => {
    markSeen(chapter.stationId);
    setMode("resting");
  };

  if (mode === "resting") {
    return (
      <button
        className="flex items-center gap-2 self-start rounded-full border border-line px-4 py-1.5 text-sm pointer-coarse:min-h-11 text-ink-quiet hover:border-brand hover:text-ink"
        onClick={() => setMode("playing")}
      >
        <span aria-hidden className="text-brand">
          ▶
        </span>
        {t(hasSeen ? "chapters.replayScene" : "chapters.watchScene", { caption: chapter.caption })}
      </button>
    );
  }

  return (
    <motion.section
      aria-label={t("chapters.sceneLabel", { caption: chapter.caption })}
      className="relative aspect-video overflow-hidden rounded-lg border border-line bg-[radial-gradient(ellipse_at_center,var(--card)_0%,var(--page)_75%)]"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <ChapterScreen chapter={chapter} tier={tier} onEnded={finish} />
      <Letterbox />
      <FilmCaption
        kicker={stationOrder ? t("chapters.stationKicker", { order: stationOrder }) : undefined}
        caption={chapter.caption}
      />
      {chapter.video && <AiMadeLabel />}
      <button
        className="absolute end-3 top-3 rounded-full bg-black/50 px-3 py-1 text-sm pointer-coarse:min-h-10 hover:bg-black/70"
        onClick={finish}
      >
        {t("chapters.skip")}
      </button>
      <ProgressLine seconds={chapter.durationSeconds} />
    </motion.section>
  );
}
