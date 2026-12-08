// Puts the judge into the journey at station 1 as the organizers' first sample graduate, and
// closes any demo screen. Organizers' pitch order, step 2. Owner: integration (demo).
"use client";

import { useJourneyData } from "@/i18n/use-journey-data";
import { useJourneyStore } from "@/state/journey-store";
import { useDemoScreen } from "./demo-screens";
import { firstStationStart } from "./first-station-start";

export function useStartAtFirstStation() {
  const data = useJourneyData();
  const start = firstStationStart(data);
  const closeScreen = useDemoScreen((state) => state.close);

  const enter = () => {
    if (!start) return;
    const journey = useJourneyStore.getState();
    journey.setProfile(start.profile);
    journey.setSimulatedNow(start.moment);
    journey.selectStation(start.stationId);
    journey.openSheet(null);
    closeScreen();
    window.scrollTo({ top: 0 });
  };
  return { name: start?.profile.name ?? null, enter };
}
