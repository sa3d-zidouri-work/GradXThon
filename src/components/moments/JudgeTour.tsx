// The judge tour: pick any of the 151 sample graduates and watch all 11 stations play by
// themselves, with each station's chapter and celebration. Opens from a corner button, or
// straight away with ?tour in the address. Mounted on the main page, so it also works from
// onboarding. Feature 46 (judge tour and persona switcher).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useMemo, useState } from "react";
import { usePageQuery } from "@/components/share/use-page-query";
import { getJourneyData } from "@/data";
import { planTourSteps } from "./tour/tour-steps";
import { TourBar } from "./tour/TourBar";
import { TourPanel } from "./tour/TourPanel";
import { useTourPlayer } from "./tour/use-tour-player";

export function JudgeTour() {
  const steps = useMemo(() => planTourSteps(getJourneyData()), []);
  const player = useTourPlayer(steps);
  const query = usePageQuery();
  const [openChoice, setOpenChoice] = useState<boolean | null>(null);
  const isOpen = openChoice ?? new URLSearchParams(query ?? "").has("tour");

  if (query === null) return null; // wait for the browser
  if (player.status === "playing" || player.status === "paused") {
    return <TourBar player={player} total={steps.length} />;
  }
  if (!isOpen) {
    // Below xl a round button the size of the helper's, so both fit their 4.5rem corners.
    return (
      <button
        aria-label="جولة المحكّمين"
        title="جولة المحكّمين"
        className="fixed start-4 bottom-4 z-30 flex size-14 items-center justify-center gap-2 rounded-full border border-gold bg-night-raised text-gold shadow-lg shadow-black/40 xl:size-auto xl:px-4 xl:py-2.5"
        onClick={() => setOpenChoice(true)}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-current">
          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
        </svg>
        <span className="hidden text-sm font-bold xl:inline">جولة المحكّمين</span>
      </button>
    );
  }
  return (
    <TourPanel
      hasFinished={player.status === "finished"}
      onStart={player.start}
      onClose={() => setOpenChoice(false)}
    />
  );
}
