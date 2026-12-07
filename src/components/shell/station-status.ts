// What each station row in the journey list says about itself, in plain words: done by you,
// needed now, open, opening on a date, or over. Requirement: show progress clearly; feature 4.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";
import { dateLocale } from "./date-locale";

export type StationTone = "done" | "now" | "open" | "later" | "over";

export interface StationStatusLine {
  tone: StationTone;
  label: string;
}

/** The label and tone of one station row, from the graduate's point of view. */
export function describeStation(
  station: StationView,
  isCompleted: boolean,
  timeZone: string,
  language: Language = defaultLanguage,
): StationStatusLine {
  const say = (key: MessageKey, day?: number) =>
    translate(
      language,
      key,
      day === undefined ? undefined : { day: shortDay(day, timeZone, language) },
    );
  if (isCompleted) return { tone: "done", label: say("shell.statusDone") };
  if (station.isToday && station.status === "open") {
    return { tone: "now", label: say("shell.statusNeededNow") };
  }
  if (station.isToday) return { tone: "now", label: say("shell.statusNextOn", station.opensAt) };
  if (station.status === "open") return { tone: "open", label: say("shell.statusOpenNow") };
  if (station.status === "upcoming") {
    return { tone: "later", label: say("shell.statusOpensOn", station.opensAt) };
  }
  return { tone: "over", label: say("shell.statusOver") };
}

/** "21 March": the day only, which is all a list row needs. */
export function shortDay(
  moment: number,
  timeZone: string,
  language: Language = defaultLanguage,
): string {
  return formatInZone(moment, timeZone, { day: "numeric", month: "long" }, dateLocale(language));
}

/** How many of the stations the graduate has finished, for the progress bar. */
export function countCompleted(stations: StationView[], completedIds: string[]): number {
  return stations.filter((station) => completedIds.includes(station.id)).length;
}

/** The stations grouped by phase, in journey order ("Before the ceremony", ...). */
export function groupByPhase(
  stations: StationView[],
): { phase: string; stations: StationView[] }[] {
  const groups: { phase: string; stations: StationView[] }[] = [];
  for (const station of [...stations].sort((a, b) => a.order - b.order)) {
    const last = groups.at(-1);
    if (last && last.phase === station.phase) last.stations.push(station);
    else groups.push({ phase: station.phase, stations: [station] });
  }
  return groups;
}
