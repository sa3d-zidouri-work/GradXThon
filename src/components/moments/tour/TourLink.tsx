// A quiet "judges' tour" link at the foot of the start screen, so judges can watch the whole
// journey before answering the questions. Hidden once the journey has started, where the
// header has its own button. Feature 46. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";

export function TourLink({ onOpen }: { onOpen: () => void }) {
  const hasProfile = useJourneyStore((state) => state.profile !== null);
  const t = useT();
  if (hasProfile) return null;
  return (
    <div className="flex justify-center pb-8">
      <button
        type="button"
        onClick={onOpen}
        className="rounded-full border border-line bg-card px-4 py-2 text-sm text-ink-quiet transition-colors hover:border-brand hover:text-brand"
      >
        {t("moments.tourLink")}
      </button>
    </div>
  );
}
