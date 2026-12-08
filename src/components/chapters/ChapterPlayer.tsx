// The cinematic layer of the journey: the opening the first time the journey opens, then the
// short chapter that opens each station, each played once (features 33 and 34). Clips and
// captions come from data/chapters.json, in the chosen language. Owner: stream 8 (chapters
// and card objects).
"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useMayAutoplay } from "@/three/objects/motion-preferences";
import { useDeviceTier } from "@/three/world/device-tier";
import { hasSeenChapter, useChapterMemory } from "./chapter-memory";
import { findChapter, openingKey, planOpening } from "./chapter-plan";
import { ChapterBand } from "./ChapterBand";
import { OpeningFilm } from "./OpeningFilm";

export function ChapterPlayer({ stationId }: { stationId: string }) {
  const { chapters, stations } = useJourneyData();
  const tier = useDeviceTier();
  const mayAutoplay = useMayAutoplay();
  const markSeen = useChapterMemory((memory) => memory.markSeen);
  const [openingPlan, setOpeningPlan] = useState(() =>
    planOpening(chapters.opening, { hasSeen: hasSeenChapter(openingKey), mayAutoplay, tier }),
  );
  const closeOpening = () => {
    markSeen(openingKey);
    setOpeningPlan("skip");
  };
  const chapter = findChapter(chapters, stationId);
  const stationOrder = stations.find((station) => station.id === stationId)?.order ?? null;

  return (
    <>
      <AnimatePresence>
        {openingPlan !== "skip" && (
          <OpeningFilm
            key="opening"
            opening={chapters.opening}
            plan={openingPlan}
            tier={tier}
            onClose={closeOpening}
          />
        )}
      </AnimatePresence>
      {chapter && openingPlan === "skip" && (
        <ChapterBand
          key={stationId}
          chapter={chapter}
          stationOrder={stationOrder}
          tier={tier}
          mayAutoplay={mayAutoplay}
        />
      )}
    </>
  );
}
