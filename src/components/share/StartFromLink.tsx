// Opens the journey a desktop handed over by QR code: reads the link, loads that profile, the
// same day of the time machine, the same station and the same language on this phone, then
// tidies the address.
// Mounted on the main page. Feature 47 (scan to continue on your phone).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import { getJourneyData } from "@/data";
import { useJourneyStore } from "@/state/journey-store";
import { readJourneyLink } from "./share-link";

export function StartFromLink() {
  useEffect(() => {
    const link = readJourneyLink(new URLSearchParams(window.location.search), getJourneyData());
    if (!link) return;
    const journey = useJourneyStore.getState();
    journey.setProfile(link.profile);
    journey.setSimulatedNow(link.simulatedNow ?? null);
    if (link.stationId) journey.selectStation(link.stationId);
    if (link.language) journey.setLanguage(link.language);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
