// Writes a number of minutes the way each language counts them: Arabic has its own words for
// one and two minutes, a plural for 3 to 10 and a singular again from 11 (دقيقة, دقيقتان,
// 3 دقائق, 11 دقيقة); English says "1 minute" and "5 minutes". Used by the gate panel, the exit
// plan and the exit simulation, in Arabic and English.
// Owner: stream 7 (campus, buses and exit).
import type { Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export function minutesText(language: Language, count: number): string {
  if (count === 1) return translate(language, "exit.minutesOne");
  if (count === 2) return translate(language, "exit.minutesTwo");
  if (count >= 3 && count <= 10) return translate(language, "exit.minutesFew", { count });
  return translate(language, "exit.minutesMany", { count });
}
