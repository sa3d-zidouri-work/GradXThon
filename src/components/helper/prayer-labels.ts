// The names of the prayers and of the calculation method in each language, for the prayer
// card and the helper's answers. Feature 50. Owner: stream 9 (helper, live mode and prayer).
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
import type { PrayerName } from "./prayer-times";

const prayerKeys = {
  fajr: "helper.fajr",
  sunrise: "helper.sunrise",
  dhuhr: "helper.dhuhr",
  asr: "helper.asr",
  maghrib: "helper.maghrib",
  isha: "helper.isha",
} as const satisfies Record<PrayerName, MessageKey>;

export function prayerLabel(language: Language, name: PrayerName): string {
  return translate(language, prayerKeys[name]);
}

/** The Arabic names, for callers that do not pass a language yet. */
export const prayerLabels = Object.fromEntries(
  Object.keys(prayerKeys).map((name) => [name, prayerLabel(defaultLanguage, name as PrayerName)]),
) as Record<PrayerName, string>;

/** How each calculation method in data/prayer.json is named on screen. */
const methodKeys: Record<string, MessageKey> = { UmmAlQura: "helper.methodUmmAlQura" };

/** The method's name in the language, or its id from the data when it has no name yet. */
export function prayerMethodLabel(language: Language, method: string): string {
  const key = methodKeys[method];
  return key ? translate(language, key) : method;
}
