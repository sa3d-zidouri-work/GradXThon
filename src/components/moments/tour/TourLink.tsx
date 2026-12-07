// Opens the judge tour. On the start screen it is a quiet link at the foot, so judges can watch
// the whole journey before answering the questions. Once the journey has started it is a round
// button in the bottom start corner (the helper keeps the end corner), labeled in full on wide
// screens. Feature 46. Owner: stream 4 (moments, sharing and offline).
"use client";

import { PlayIcon } from "@/components/shell/icons";
import { useJourneyStore } from "@/state/journey-store";

export function TourLink({ onOpen }: { onOpen: () => void }) {
  const hasProfile = useJourneyStore((state) => state.profile !== null);
  if (hasProfile) {
    return (
      <button
        type="button"
        aria-label="جولة المحكّمين"
        title="جولة المحكّمين"
        onClick={onOpen}
        className="fixed start-4 bottom-4 z-30 flex size-14 items-center justify-center gap-2 rounded-full border border-brand bg-card text-brand shadow-lg shadow-black/40 xl:size-auto xl:px-4 xl:py-2.5"
      >
        <PlayIcon className="size-5" />
        <span className="hidden text-sm font-bold xl:inline">جولة المحكّمين</span>
      </button>
    );
  }
  return (
    <div className="flex justify-center pb-8">
      <button
        type="button"
        onClick={onOpen}
        className="rounded-full border border-line bg-card px-4 py-2 text-sm text-ink-quiet transition-colors hover:border-brand hover:text-brand"
      >
        ▶ جولة للمحكّمين: شاهد الرحلة كاملة
      </button>
    </div>
  );
}
