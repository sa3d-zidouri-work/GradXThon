// The facts that belong to one graduate on a station, read from their record: their gown day,
// their pickup room, their invitations. Shown only when the graduate is known.
// Features 4 and 7. Owner: stream 3 (app shell and cards).
import type { Graduate } from "@/contracts/domain";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";
import { invitationCount } from "./card-text";

export interface PersonalFact {
  label: string;
  value: string;
}

type FactReader = (graduate: Graduate, timeZone: string) => PersonalFact[];

function formatDay(localDate: string, timeZone: string): string {
  return formatInZone(zonedLocalToEpoch(localDate, timeZone), timeZone, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Station id (from data/stations.json) -> the graduate's own facts for it. */
const factsByStationId: Record<string, FactReader> = {
  "gown-schedule": (graduate, timeZone) => [
    { label: "يوم استلامك", value: formatDay(graduate.gownPickupDate, timeZone) },
  ],
  "gown-pickup": (graduate, timeZone) => [
    { label: "مكان استلامك", value: graduate.gownPickupLocation },
    { label: "يومك", value: formatDay(graduate.gownPickupDate, timeZone) },
  ],
  invitations: (graduate) => [{ label: "دعواتك", value: invitationCount(graduate.guestTickets) }],
};

export function personalFacts(
  stationId: string,
  graduate: Graduate | null,
  timeZone: string,
): PersonalFact[] {
  const readFacts = factsByStationId[stationId];
  if (!graduate || !readFacts) return [];
  return readFacts(graduate, timeZone);
}
