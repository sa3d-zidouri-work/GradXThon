// Keeps lang and dir on <html> in step with the chosen language: Arabic reads right to left,
// English left to right. The page-head script sets the same values before the first paint.
// Requirement: the whole site in Arabic and English. Owner: integration.
"use client";

import { useEffect } from "react";
import { useJourneyStore } from "@/state/journey-store";
import { directionOf } from "./language";

export function LanguageSync() {
  const language = useJourneyStore((state) => state.language);

  useEffect(() => {
    const page = document.documentElement;
    page.lang = language;
    page.dir = directionOf(language);
  }, [language]);

  return null;
}
