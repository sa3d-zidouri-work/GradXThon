// The facts that belong to one graduate on a station, read from their record: their gown day,
// their pickup room, their invitations. Shown only when the graduate is known.
// Features 4 and 7. Owner: stream 3 (app shell and cards).
import type { Graduate } from "@/contracts/domain";
import { dateLocale } from "@/components/shell/date-locale";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";
import { invitationCount } from "./card-text";

export interface PersonalFact {
  label: string;
  value: string;
}

type FactReader = (graduate: Graduate, timeZone: string, language: Language) => PersonalFact[];

function formatDay(localDate: string, timeZone: string, language: Language): string {
  return formatInZone(
    zonedLocalToEpoch(localDate, timeZone),
    timeZone,
    { weekday: "long", day: "numeric", month: "long" },
    dateLocale(language),
  );
}

/** Station id (from data/stations.json) -> the graduate's own facts for it. */
const factsByStationId: Record<string, FactReader> = {
  "gown-schedule": (graduate, timeZone, language) => [
    {
      label: translate(language, "cards.yourPickupDay"),
      value: formatDay(graduate.gownPickupDate, timeZone, language),
    },
  ],
  "gown-pickup": (graduate, timeZone, language) => [
    { label: translate(language, "cards.yourPickupPlace"), value: graduate.gownPickupLocation },
    {
      label: translate(language, "cards.yourDay"),
      value: formatDay(graduate.gownPickupDate, timeZone, language),
    },
  ],
  invitations: (graduate, _timeZone, language) => [
    {
      label: translate(language, "cards.yourInvitations"),
      value: invitationCount(graduate.guestTickets, language),
    },
  ],
};

export function personalFacts(
  stationId: string,
  graduate: Graduate | null,
  timeZone: string,
  language: Language = defaultLanguage,
): PersonalFact[] {
  const readFacts = factsByStationId[stationId];
  if (!graduate || !readFacts) return [];
  return readFacts(graduate, timeZone, language);
}
