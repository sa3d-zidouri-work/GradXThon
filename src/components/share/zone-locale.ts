// The locale to format dates and times with on the share and ticket screens. Arabic keeps
// formatInZone's own default (Arabic words with 0-9 digits, as the app has always shown);
// English uses the English locale. Requirement: the whole site in Arabic and English.
// Owner: stream 4 (moments, sharing and offline).
import { localeOf, type Language } from "@/i18n/language";

/** Pass as the last argument of formatInZone; undefined keeps the Arabic default. */
export function zoneLocale(language: Language): string | undefined {
  return language === "ar" ? undefined : localeOf(language);
}
