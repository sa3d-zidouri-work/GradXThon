// Opens the journey a desktop handed over by QR code: reads the link, loads that profile, the
// same day of the time machine, the same station and the same language on this phone, then
// tidies the address. A link that only names a language (?l=en) opens the page in it for a
// first-time visitor; a language they already chose on this phone wins.
// Mounted on the main page. Feature 47 (scan to continue on your phone).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import { getJourneyData } from "@/data";
import { journeyStorageKey } from "@/lib/theme";
import { useJourneyStore } from "@/state/journey-store";
import { readJourneyLink, readLinkLanguage } from "./share-link";

export function StartFromLink() {
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const link = readJourneyLink(query, getJourneyData());
    if (!link) {
      const language = readLinkLanguage(query);
      const hasOwnChoice = localStorage.getItem(journeyStorageKey) !== null;
      if (language && !hasOwnChoice) useJourneyStore.getState().setLanguage(language);
      return;
    }
    const journey = useJourneyStore.getState();
    journey.setProfile(link.profile);
    journey.setSimulatedNow(link.simulatedNow ?? null);
    if (link.stationId) journey.selectStation(link.stationId);
    if (link.language) journey.setLanguage(link.language);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
