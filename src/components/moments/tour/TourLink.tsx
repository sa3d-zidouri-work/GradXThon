// Opens the judge tour. On the start screen it is a quiet link at the foot, so judges can watch
// the whole journey before answering the questions. Once the journey has started it is a
// floating button with the same look and placement rules as the helper's (shell's
// floating-buttons), hidden while a show or dialog is open. Feature 46.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { floatingButtonClass, floatingLabelClass } from "@/components/shell/floating-buttons";
import { PlayIcon } from "@/components/shell/icons";
import { useOverlayOpen } from "@/components/shell/use-overlay-open";
import { useJourneyStore } from "@/state/journey-store";

export function TourLink({ onOpen }: { onOpen: () => void }) {
  const hasProfile = useJourneyStore((state) => state.profile !== null);
  const isCovered = useOverlayOpen(true);
  if (hasProfile) {
    return (
      <button
        type="button"
        aria-label="جولة المحكّمين"
        title="جولة المحكّمين"
        onClick={onOpen}
        className={floatingButtonClass("tour", isCovered)}
      >
        <PlayIcon className="size-5 shrink-0" />
        <span className={floatingLabelClass}>جولة المحكّمين</span>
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
