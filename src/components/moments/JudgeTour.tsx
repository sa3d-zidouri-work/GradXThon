// The judge tour: pick any of the 151 sample graduates and watch all 11 stations play by
// themselves, with each station's chapter and celebration. Opens from the journey header's
// "judges' tour" button, a quiet link on the start screen, or straight away with ?tour. Mounted
// on the main page, so it also works from onboarding. Feature 46 (judge tour and persona
// switcher).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useMemo, useState } from "react";
import { usePageQuery } from "@/components/share/use-page-query";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useJourneyStore } from "@/state/journey-store";
import { planTourSteps } from "./tour/tour-steps";
import { TourBar } from "./tour/TourBar";
import { TourLink } from "./tour/TourLink";
import { TourPanel } from "./tour/TourPanel";
import { useTourPlayer } from "./tour/use-tour-player";

export function JudgeTour() {
  const data = useJourneyData();
  const steps = useMemo(() => planTourSteps(data), [data]);
  const player = useTourPlayer(steps);
  const query = usePageQuery();
  const sheet = useJourneyStore((state) => state.sheet);
  const openSheet = useJourneyStore((state) => state.openSheet);
  const [openChoice, setOpenChoice] = useState<boolean | null>(null);
  const isOpen = sheet === "tour" || (openChoice ?? new URLSearchParams(query ?? "").has("tour"));
  const close = () => {
    setOpenChoice(false);
    openSheet(null);
  };

  if (query === null) return null; // wait for the browser
  if (player.status === "playing" || player.status === "paused") {
    return <TourBar player={player} total={steps.length} />;
  }
  if (!isOpen) return <TourLink onOpen={() => setOpenChoice(true)} />;
  return (
    <TourPanel hasFinished={player.status === "finished"} onStart={player.start} onClose={close} />
  );
}
