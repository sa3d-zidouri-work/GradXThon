// Keeps <html> in step with the chosen language and look: lang and dir for Arabic or English,
// and data-theme for light or dark, following the phone's setting until the person picks one.
// The page-head script sets the same values before the first paint; this reads the saved
// values directly (not the hydration-safe ones), so it never flips them back for a moment.
// Requirement: Arabic and English, light and dark. Owner: integration.
"use client";

import { useEffect } from "react";
import { directionOf } from "@/i18n/language";
import { useJourneyStore } from "@/state/journey-store";
import { resolveTheme } from "@/theme/theme";

const darkQuery = "(prefers-color-scheme: dark)";

export function PageSettingsSync() {
  const language = useJourneyStore((state) => state.language);
  const picked = useJourneyStore((state) => state.theme);

  useEffect(() => {
    const page = document.documentElement;
    page.lang = language;
    page.dir = directionOf(language);
  }, [language]);

  useEffect(() => {
    const system = matchMedia(darkQuery);
    const apply = () =>
      document.documentElement.setAttribute("data-theme", resolveTheme(picked, system.matches));
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [picked]);

  return null;
}
