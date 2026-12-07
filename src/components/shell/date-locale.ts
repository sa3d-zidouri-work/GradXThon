// The locale for every date, time and relative time on the shell and the cards: the language's
// own locale (localeOf) with Latin digits, so Arabic keeps the digits it has always shown
// ("15" rather than Arabic-Indic digits) and English reads "15 April".
// Requirement: the whole site in Arabic and English. Owner: stream 3 (app shell and cards).
import { localeOf, type Language } from "@/i18n/language";

export function dateLocale(language: Language): string {
  return `${localeOf(language)}-u-nu-latn`;
}
