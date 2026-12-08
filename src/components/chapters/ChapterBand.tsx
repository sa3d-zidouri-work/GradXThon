// A station's cinematic chapter above its card: it plays once by itself, can be skipped,
// then folds calmly into a slim replay chip. In sight, the frame fades and glides down to the
// chip's height; scrolled past, it fades where it stands while the page holds still; with
// reduced motion it simply swaps (see use-steady-band). Its words are in Arabic or English.
// Feature 33.
// Owner: stream 8 (chapters and card objects).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { useRef, useState } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { useT } from "@/i18n/use-t";
import { hasSeenChapter, useChapterMemory } from "./chapter-memory";
import { initialChapterMode, shownSeconds, type Chapter, type ChapterMode } from "./chapter-plan";
import { ChapterReplayChip } from "./ChapterReplayChip";
import { ChapterScreen } from "./ChapterScreen";
import { AiMadeLabel, FilmCaption, Letterbox, ProgressLine, SkipButton } from "./FilmDecor";
import { useSteadyBand } from "./use-steady-band";

interface ChapterBandProps {
  chapter: Chapter;
  /** The station's number in the journey, shown above the caption. */
  stationOrder: number | null;
  tier: DeviceTier;
  mayAutoplay: boolean;
}

/** folding = the film fades out over the chip that takes its place. */
type BandMode = ChapterMode | "folding";

/** Where the film sits while it folds: on top of the gliding band, or held in place. */
const foldingFilmPlace = {
  glides: "pointer-events-none absolute inset-x-0 top-0",
  holds: "pointer-events-none absolute inset-x-0 bottom-0 z-10",
};

export function ChapterBand({ chapter, stationOrder, tier, mayAutoplay }: ChapterBandProps) {
  const [mode, setMode] = useState<BandMode>(() =>
    initialChapterMode({ hasSeen: hasSeenChapter(chapter.stationId), mayAutoplay }),
  );
  const [foldsInPlace, setFoldsInPlace] = useState(false);
  /** Counts replays, so each replay starts the film afresh even mid-fold. */
  const [playCount, setPlayCount] = useState(0);
  const isCalm = useReducedMotionConfig() ?? false;
  const t = useT();
  const bandRef = useRef<HTMLDivElement>(null);
  const prepareChange = useSteadyBand(bandRef, isCalm);
  const markSeen = useChapterMemory((memory) => memory.markSeen);
  const hasSeen = useChapterMemory((memory) => memory.seenIds.includes(chapter.stationId));

  const finish = () => {
    if (mode !== "playing") return;
    markSeen(chapter.stationId);
    setFoldsInPlace(prepareChange());
    setMode(isCalm ? "resting" : "folding");
  };
  const replay = () => {
    prepareChange();
    setPlayCount(playCount + 1);
    setMode("playing");
  };
  const isFolding = mode === "folding";

  return (
    <div ref={bandRef} className="relative flex flex-col">
      {mode !== "playing" && (
        <ChapterReplayChip
          caption={chapter.caption}
          hasSeen={hasSeen}
          fadesIn={isFolding}
          onReplay={replay}
        />
      )}
      {mode !== "resting" && (
        <motion.section
          key={playCount}
          aria-label={t("chapters.sceneLabel", { caption: chapter.caption })}
          inert={isFolding}
          // A film is always shown on a night screen, whatever the page look.
          data-theme="dark"
          className={`text-ink aspect-video shrink-0 overflow-hidden rounded-lg border border-line bg-[radial-gradient(ellipse_at_center,var(--card)_0%,var(--page)_75%)] ${
            isFolding ? foldingFilmPlace[foldsInPlace ? "holds" : "glides"] : "relative"
          }`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={isFolding ? { opacity: 0 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          onAnimationComplete={() => isFolding && setMode("resting")}
        >
          <ChapterScreen chapter={chapter} tier={tier} onEnded={finish} />
          <Letterbox />
          <FilmCaption
            kicker={stationOrder ? t("chapters.stationKicker", { order: stationOrder }) : undefined}
            caption={chapter.caption}
          />
          {chapter.video && <AiMadeLabel />}
          <SkipButton onSkip={finish} />
          <ProgressLine seconds={shownSeconds(chapter)} />
        </motion.section>
      )}
    </div>
  );
}
