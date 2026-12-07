// The language switch (العربية / English) and the light/dark switch, side by side. Each is a
// 44px touch target with a spoken label in the current language. "brand" sits on the teal
// header, "page" on the cream or dark page.
// Requirement: Arabic and English, light and dark mode toggle. Owner: integration.
"use client";

import { useSyncExternalStore } from "react";
import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import type { Theme } from "@/theme/theme";
import { MoonIcon, SunIcon } from "./settings-icons";

interface SettingsTogglesProps {
  surface?: "brand" | "page";
}

const looks = {
  brand: "border-on-brand/30 text-on-brand hover:bg-on-brand/10 focus-visible:outline-on-brand",
  page: "border-line bg-card text-ink hover:border-line-strong",
};

/** Watches the data-theme the page actually shows, set before paint and by PageSettingsSync. */
function subscribeToShownTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function useShownTheme(): Theme {
  return useSyncExternalStore(
    subscribeToShownTheme,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light",
  );
}

export function SettingsToggles({ surface = "page" }: SettingsTogglesProps) {
  const t = useT();
  const language = useLanguage();
  const setLanguage = useJourneyStore((state) => state.setLanguage);
  const setTheme = useJourneyStore((state) => state.setTheme);
  const shownTheme = useShownTheme();
  const button = `flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors ${looks[surface]}`;
  const otherLanguage = language === "ar" ? "en" : "ar";
  const themeLabel = shownTheme === "dark" ? t("settings.toLight") : t("settings.toDark");

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={button}
        aria-label={t("settings.switchLanguage")}
        onClick={() => setLanguage(otherLanguage)}
      >
        <span lang={otherLanguage}>{t("settings.otherLanguageName")}</span>
      </button>
      <button
        type="button"
        className={button}
        aria-label={themeLabel}
        title={themeLabel}
        onClick={() => setTheme(shownTheme === "dark" ? "light" : "dark")}
      >
        {shownTheme === "dark" ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
      </button>
    </div>
  );
}
