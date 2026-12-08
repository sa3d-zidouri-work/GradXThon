// The small "watch the scene" button beside "listen" in a station card's header: one tap
// plays the station's chapter again above the card. Shown only for stations with a chapter.
// Its words are in Arabic or English. Feature 33. Owner: stream 8 (chapters and card objects).
"use client";

import { PlayIcon } from "@/components/shell/icons";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { findChapter } from "./chapter-plan";
import { useChapterReplay } from "./chapter-replay";

export function ChapterReplayButton({ stationId }: { stationId: string }) {
  const { chapters } = useJourneyData();
  const askReplay = useChapterReplay((state) => state.askReplay);
  const t = useT();
  const chapter = findChapter(chapters, stationId);
  if (!chapter) return null;

  return (
    <button
      type="button"
      onClick={() => askReplay(stationId)}
      title={t("chapters.replayScene", { caption: chapter.caption })}
      className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm text-ink-quiet transition-colors pointer-coarse:h-11 hover:border-line-strong hover:text-ink"
    >
      <PlayIcon className="size-4 text-brand" />
      {t("chapters.watchScene")}
    </button>
  );
}
