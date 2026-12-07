// The celebration when a graduate reaches a station: a small burst on ordinary days, a big
// one on ceremony day, and the cap toss with fireworks once the ceremony starts. Each
// station celebrates once per visit at each size. Features 8 and 19.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { findCollege } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { useNow } from "@/state/use-now";
import { celebrationWords } from "./celebration-message";
import { pickCelebrationSize } from "./celebration-plan";
import { CelebrationBurst } from "./CelebrationBurst";
import { useFirstTime } from "./use-first-time";

export function Celebration({
  stationId,
  isCeremonyDay,
  finishedByGraduate = false,
}: {
  stationId: string;
  isCeremonyDay: boolean;
  /** The graduate finished it themselves, so it celebrates even before it opens. */
  finishedByGraduate?: boolean;
}) {
  const now = useNow();
  const profile = useJourneyStore((state) => state.profile);
  const data = useJourneyData();
  const language = useLanguage();
  const station = data.stations.find((candidate) => candidate.id === stationId);
  const size =
    station && now !== null
      ? (pickCelebrationSize(station, now, data.meta.ceremonyStartsAt, isCeremonyDay) ??
        (finishedByGraduate ? "small" : null))
      : null;
  const key = `${stationId}:${size}`;
  const isFirstTime = useFirstTime(key);
  const collegeColor = profile ? findCollege(data, profile.collegeCode)?.color : undefined;

  if (!station || !size || !isFirstTime) return null;
  const words = celebrationWords({
    size,
    stationTitle: station.title,
    batch: data.meta.batch,
    name: profile?.name,
    language,
  });
  return (
    <CelebrationBurst
      key={key}
      size={size}
      words={words}
      collegeColor={collegeColor}
      seed={station.order * 97 + size.length}
    />
  );
}
