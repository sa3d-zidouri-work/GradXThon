// The facts an FAQ answer can name, read from the data for one graduate and one station:
// "{college}", "{seat}", "{ceremonyTime}", and "{details.KEY}" or "{guests.KEY}" for the
// answer's own station, as this graduate sees it, worded and dated in the answer's language.
// Unknown facts give null.
// Feature 31 (personal answers). Owner: stream 9 (helper, live mode and prayer).
import type { Graduate, JourneyData, Profile, Station } from "@/contracts/domain";
import { getCeremonyDayPrayers, type PrayerName } from "@/components/helper/prayer-times";
import { findCollege } from "@/engine";
import { defaultLanguage, localeOf, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";
import type { FactReader } from "./fill-answer";

export interface FactSource {
  data: JourneyData;
  profile: Profile | null;
  graduate: Graduate | null;
  /** The station the answer belongs to. */
  station: Station | null;
  /** The answer's language; Arabic when left out. */
  language?: Language;
}

type DataValue = string | string[] | Record<string, string> | undefined;

/** One line of text from a string, a list or a small table, joined in the language's way. */
function asText(value: DataValue, joiner: string): string | null {
  if (value === undefined || value === "") return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join(joiner);
  return Object.entries(value)
    .map(([label, text]) => `${label}: ${text}`)
    .join(joiner);
}

/** The prayers that fall in the ceremony evening, shown by name and time. */
const eveningPrayers: Partial<Record<PrayerName, MessageKey>> = {
  asr: "app.prayerAsr",
  maghrib: "app.prayerMaghrib",
  isha: "app.prayerIsha",
};

export function readFacts(source: FactSource): FactReader {
  const { data, profile, graduate, station, language = defaultLanguage } = source;
  const { timeZone } = data.meta;
  // Arabic keeps formatInZone's default (Arabic words, 0-9 digits).
  const locale = language === defaultLanguage ? undefined : localeOf(language);
  const day = (moment: number) => formatInZone(moment, timeZone, { dateStyle: "full" }, locale);
  const time = (moment: number) => formatInZone(moment, timeZone, { timeStyle: "short" }, locale);
  const joiner = translate(language, "app.listJoiner");
  const list = (value: DataValue) => asText(value, joiner);

  const namedFacts: Record<string, () => string | null> = {
    name: () => profile?.name ?? null,
    college: () => (profile ? (findCollege(data, profile.collegeCode)?.name ?? null) : null),
    venue: () => data.meta.venue,
    ceremonyDay: () => day(data.meta.ceremonyStartsAt),
    ceremonyTime: () => time(data.meta.ceremonyStartsAt),
    rehearsalDay: () => day(data.meta.rehearsal.startsAt),
    rehearsalTime: () => time(data.meta.rehearsal.startsAt),
    rehearsalEnd: () => time(data.meta.rehearsal.endsAt),
    ceremonyPrayers: () =>
      getCeremonyDayPrayers(data)
        .flatMap((prayer) => {
          const nameKey = eveningPrayers[prayer.name];
          return nameKey ? [`${translate(language, nameKey)} ${time(prayer.at)}`] : [];
        })
        .join(joiner),
    seat: () =>
      graduate
        ? translate(language, "app.seatFact", {
            zone: graduate.seat.zone,
            row: graduate.seat.row,
            number: graduate.seat.number,
          })
        : null,
    guestTickets: () => (graduate ? String(graduate.guestTickets) : null),
    gownDay: () =>
      graduate ? day(zonedLocalToEpoch(`${graduate.gownPickupDate}T12:00`, timeZone)) : null,
    marchGroup: () => graduate?.marchGroup ?? null,
    marchOrder: () => (graduate ? String(graduate.collegeOrderInMarch) : null),
    deadline: () =>
      station?.nextDeadline
        ? translate(language, "app.deadlineFact", {
            label: station.nextDeadline.label,
            day: day(station.nextDeadline.at),
            time: time(station.nextDeadline.at),
          })
        : null,
    summary: () => station?.summary ?? null,
    note: () => station?.note ?? null,
    // English list items start with a capital on the card; inside a sentence they do not.
    bring: () =>
      list(
        station?.bring.length
          ? station.bring.map((item) =>
              language === "en" ? item.charAt(0).toLowerCase() + item.slice(1) : item,
            )
          : undefined,
      ),
  };

  return (key) => {
    const [group, field] = key.split(".");
    if (group === "details" && field && profile) {
      return list(station?.detailsByGender[profile.gender]?.[field]);
    }
    if (group === "guests" && field) return list(station?.guests?.[field]);
    return namedFacts[key]?.() ?? null;
  };
}
