// "In 25 minutes" and "in 2 hours" in the chosen language (Arabic with Latin digits), for the
// prayer card and live mode. Features 42 and 50. Owner: stream 9 (helper, live mode and prayer).
import { defaultLanguage, localeOf, type Language } from "@/i18n/language";

const relativeTimeLocales: Record<Language, string> = { ar: "ar-u-nu-latn", en: localeOf("en") };

/** How long until a moment, in minutes under an hour and in hours after that. */
export function timeUntil(moment: number, now: number, language: Language = defaultLanguage) {
  const format = new Intl.RelativeTimeFormat(relativeTimeLocales[language], { numeric: "auto" });
  const minutes = Math.max(0, Math.ceil((moment - now) / 60_000));
  return minutes < 60
    ? format.format(minutes, "minute")
    : format.format(Math.round(minutes / 60), "hour");
}
