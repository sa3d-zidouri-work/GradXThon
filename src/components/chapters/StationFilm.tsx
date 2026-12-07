// A station's short film, offered as a button on the station page and played only when the
// graduate taps it, so nothing moves on its own while they read. Feature 33.
// Owner: stream 8 (chapters and card objects).
"use client";

import { useJourneyData } from "@/i18n/use-journey-data";
import { useDeviceTier } from "@/three/world/device-tier";
import { findChapter } from "./chapter-plan";
import { ChapterBand } from "./ChapterBand";

export function StationFilm({ stationId }: { stationId: string }) {
  const { chapters, stations } = useJourneyData();
  const tier = useDeviceTier();
  const chapter = findChapter(chapters, stationId);
  if (!chapter) return null;
  const stationOrder = stations.find((station) => station.id === stationId)?.order ?? null;
  return (
    <ChapterBand
      key={stationId}
      chapter={chapter}
      stationOrder={stationOrder}
      tier={tier}
      mayAutoplay={false}
    />
  );
}
