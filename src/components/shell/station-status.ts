// What each station row in the journey list says about itself, in plain words: done by you,
// needed now, open, opening on a date, or over. Requirement: show progress clearly; feature 4.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { formatInZone } from "@/lib/time-zone";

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
): StationStatusLine {
  if (isCompleted) return { tone: "done", label: "أنجزتها" };
  if (station.isToday && station.status === "open") return { tone: "now", label: "مطلوبة الآن" };
  if (station.isToday)
    return { tone: "now", label: `التالية · ${shortDay(station.opensAt, timeZone)}` };
  if (station.status === "open") return { tone: "open", label: "مفتوحة الآن" };
  if (station.status === "upcoming") {
    return { tone: "later", label: `تفتح ${shortDay(station.opensAt, timeZone)}` };
  }
  return { tone: "over", label: "انتهت" };
}

/** "21 مارس": the day only, which is all a list row needs. */
export function shortDay(moment: number, timeZone: string): string {
  return formatInZone(moment, timeZone, { day: "numeric", month: "long" });
}

/** How many of the stations the graduate has finished, for the progress bar. */
export function countCompleted(stations: StationView[], completedIds: string[]): number {
  return stations.filter((station) => completedIds.includes(station.id)).length;
}

/** The stations grouped by phase, in journey order ("قبل الحفل", "البروفة والوصول", ...). */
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
