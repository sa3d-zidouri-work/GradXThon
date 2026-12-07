// The judge tour: pick any of the 151 sample graduates and watch all 11 stations play by
// themselves in about two minutes, gliding down to each 3D scene, then end on the shows
// (opening, night film, seat look-around, graduation pass). Opens from the journey header's
// "جولة للمحكّمين" button, a quiet link on the start screen, or straight away with ?tour.
// Mounted on the main page, so it also works from onboarding. Feature 46 (judge tour and
// persona switcher).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useMemo, useState } from "react";
import { usePageQuery } from "@/components/share/use-page-query";
import { getJourneyData } from "@/data";
import { stationsWithMaps } from "@/registry/station-extras";
import { useJourneyStore } from "@/state/journey-store";
import { planTourSteps } from "./tour/tour-steps";
import { TourBar } from "./tour/TourBar";
import { TourLink } from "./tour/TourLink";
import { TourPanel } from "./tour/TourPanel";
import { useTourPlayer } from "./tour/use-tour-player";

export function JudgeTour() {
  const steps = useMemo(() => {
    const data = getJourneyData();
    const withScenes = stationsWithMaps(data.stations.map((station) => station.id));
    return planTourSteps(
      data,
      withScenes.map((station) => station.id),
    );
  }, []);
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
