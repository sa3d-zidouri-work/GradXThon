// What plays inside a station chapter's frame: the Higgsfield clip once it has arrived, or
// until then the station's miniature under a slow camera push-in (the plan's safety net),
// framed between the letterbox bars so the bars never cut the model. Feature 33.
// Owner: stream 8 (chapters and card objects).
"use client";

import dynamic from "next/dynamic";
import { useEffect, useEffectEvent } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { chapterSpeed, shownSeconds, type Chapter } from "./chapter-plan";

const StationObject = dynamic(
  () => import("@/three/objects/StationObject").then((module) => module.StationObject),
  { ssr: false },
);

interface ChapterScreenProps {
  chapter: Chapter;
  tier: DeviceTier;
  onEnded: () => void;
}

export function ChapterScreen({ chapter, tier, onEnded }: ChapterScreenProps) {
  const endChapter = useEffectEvent(onEnded);
  const seconds = shownSeconds(chapter);
  const limitMs = (chapter.video ? seconds + 4 : seconds) * 1000;
  useEffect(() => {
    const timer = setTimeout(endChapter, limitMs);
    return () => clearTimeout(timer);
  }, [limitMs]);

  if (chapter.video) {
    return (
      <video
        className="absolute inset-0 size-full object-cover"
        src={chapter.video}
        poster={chapter.poster ?? undefined}
        autoPlay
        muted
        playsInline
        onLoadedMetadata={(event) => {
          event.currentTarget.playbackRate = chapterSpeed;
        }}
        onEnded={onEnded}
        onError={onEnded}
      />
    );
  }
  if (tier === "flat") return null;
  return (
    <div className="absolute inset-x-0 top-[8%] bottom-[8%]" aria-hidden>
      <StationObject
        stationId={chapter.stationId}
        variant="hero"
        tier={tier}
        isAnimated
        heroSeconds={seconds}
      />
    </div>
  );
}
