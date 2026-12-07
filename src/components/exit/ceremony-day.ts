// Turns a clock time on ceremony day ("16:00") into an exact moment, in the time zone the
// data names. Used by the lot fill estimate behind the living night and by the family arrival
// advice. Features 21 and 49. Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";

const isoDate: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };

/** The local calendar day of a moment, as "2027-04-15". */
function localDay(data: JourneyData, moment: number): string {
  return formatInZone(moment, data.meta.timeZone, isoDate, "en-CA");
}

export function isCeremonyDay(data: JourneyData, moment: number): boolean {
  return localDay(data, moment) === localDay(data, data.meta.ceremonyStartsAt);
}

export function onCeremonyDay(data: JourneyData, localTime: string): number {
  const day = localDay(data, data.meta.ceremonyStartsAt);
  return zonedLocalToEpoch(`${day}T${localTime}`, data.meta.timeZone);
}
