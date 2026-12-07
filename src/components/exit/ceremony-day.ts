// Turns a clock time on ceremony day ("16:00") into an exact moment, in the time zone the
// data names. Used by the family arrival advice. Feature 49. Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";

const isoDate: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };

export function onCeremonyDay(data: JourneyData, localTime: string): number {
  const day = formatInZone(data.meta.ceremonyStartsAt, data.meta.timeZone, isoDate, "en-CA");
  return zonedLocalToEpoch(`${day}T${localTime}`, data.meta.timeZone);
}
