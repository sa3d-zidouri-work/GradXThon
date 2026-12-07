// The locale for times, dates and numbers on screen: Arabic with the Latin digits the
// organizers use, or English. Used by the exit, helper and procession screens.
// Requirement: the whole site in Arabic and English. Owner: stream 7 (campus, buses and exit).
import { localeOf, type Language } from "@/i18n/language";

export function screenLocale(language: Language): string {
  return language === "ar" ? "ar-SA-u-nu-latn" : localeOf(language);
}
