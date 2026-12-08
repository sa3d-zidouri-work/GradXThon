// The Arabic and English switch: shows the letters of the language it switches to ("EN" in
// Arabic, "ع" in English) and turns the whole site over, direction included.
// Requirement: the whole site in Arabic and English. Owner: stream 3 (app shell and cards).
"use client";

import { useLanguage, useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { IconButton } from "./IconButton";

export function LanguageToggle() {
  const t = useT();
  const language = useLanguage();
  const setLanguage = useJourneyStore((state) => state.setLanguage);

  return (
    <IconButton
      label={t("settings.switchLanguage")}
      lang={language === "ar" ? "en" : "ar"}
      onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
    >
      <span aria-hidden className="text-sm font-bold">
        {language === "ar" ? "EN" : "ع"}
      </span>
    </IconButton>
  );
}
