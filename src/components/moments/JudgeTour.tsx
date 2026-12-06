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
    return (
      <button
        className="fixed start-4 bottom-4 z-30 rounded-full border border-gold bg-night-raised px-4 py-2.5 text-sm font-bold text-gold shadow-lg shadow-black/40"
        onClick={() => setOpenChoice(true)}
      >
        جولة المحكّمين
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
