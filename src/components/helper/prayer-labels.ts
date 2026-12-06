// Arabic names of the prayers, for the prayer card and the helper's answers.
// Feature 50. Owner: stream 9 (helper, live mode and prayer).
import type { PrayerName } from "./prayer-times";

export const prayerLabels: Record<PrayerName, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

/** How each calculation method in data/prayer.json is named on screen. */
export const prayerMethodLabels: Record<string, string> = {
  UmmAlQura: "تقويم أم القرى",
};
