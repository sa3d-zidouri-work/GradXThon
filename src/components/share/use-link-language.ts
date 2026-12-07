// A family member or guest who opens a shared link for the first time sees the page in the
// language the graduate shared it in. From then on their own choice, saved on their phone,
// wins. Features 25 (family share link) and guest tickets.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect } from "react";
import type { Language } from "@/i18n/language";
import { useJourneyStore } from "@/state/journey-store";
import { journeyStorageKey } from "@/state/storage-key";

export function useLinkLanguage(language: Language | undefined): void {
  useEffect(() => {
    const hasOwnChoice = localStorage.getItem(journeyStorageKey) !== null;
    if (language && !hasOwnChoice) useJourneyStore.getState().setLanguage(language);
  }, [language]);
}
