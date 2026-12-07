// The time machine's range and its quick stops, all read from the data: the slider spans the
// whole journey, one stop lands on the day each station becomes today's station, and two more
// land on the rehearsal and the ceremony, named in Arabic or English. Feature 3.
// Owner: stream 3 (app shell and cards).
import type { JourneyMeta, Station } from "@/contracts/domain";
import { getTodayStartTimes } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

const DAY = 86_400_000;

export interface TimeStop {
  label: string;
  at: number;
}

export interface TimeRange {
  first: number;
  last: number;
}

/** From two days before the first station opens to when the last one closes. */
export function timeMachineRange(stations: Station[]): TimeRange {
  return {
    first: Math.min(...stations.map((station) => station.opensAt)) - 2 * DAY,
    last: Math.max(...stations.map((station) => station.closesAt)),
  };
}

/** Keeps a moment inside the time machine's range. */
export function clampToRange(moment: number, range: TimeRange): number {
  return Math.min(Math.max(moment, range.first), range.last);
}

/** "Take me to station N": the first moment each station is today's, in station order. */
export function stationStops(stations: Station[]): (TimeStop & { order: number })[] {
  const startTimes = getTodayStartTimes(stations);
  return stations
    .filter((station) => startTimes[station.id] !== undefined)
    .map((station) => ({ order: station.order, label: station.title, at: startTimes[station.id] }));
}

/** The two big evenings: the rehearsal and the ceremony. */
export function eveningStops(meta: JourneyMeta, language: Language = defaultLanguage): TimeStop[] {
  return [
    { label: translate(language, "shell.rehearsal"), at: meta.rehearsal.startsAt },
    { label: translate(language, "shell.ceremonyStart"), at: meta.ceremonyStartsAt },
  ];
}
