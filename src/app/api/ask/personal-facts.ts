// The facts an FAQ answer can name, read from the data for one graduate and one station:
// "{college}", "{seat}", "{ceremonyTime}", and "{details.KEY}" or "{guests.KEY}" for the
// answer's own station, as this graduate sees it. Unknown facts give null.
// Feature 31 (personal answers). Owner: stream 9 (helper, live mode and prayer).
import type { Graduate, JourneyData, Profile, Station } from "@/contracts/domain";
import { prayerLabels } from "@/components/helper/prayer-labels";
import { getCeremonyDayPrayers } from "@/components/helper/prayer-times";
import { findCollege } from "@/engine";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";
import type { FactReader } from "./fill-answer";

export interface FactSource {
  data: JourneyData;
  profile: Profile | null;
  graduate: Graduate | null;
  /** The station the answer belongs to. */
  station: Station | null;
}

type DataValue = string | string[] | Record<string, string> | undefined;

/** One line of Arabic text from a string, a list or a small table. */
function asText(value: DataValue): string | null {
  if (value === undefined || value === "") return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join("، ");
  return Object.entries(value)
    .map(([label, text]) => `${label}: ${text}`)
    .join("، ");
}

/** The prayers that fall in the ceremony evening, shown by name and time. */
const eveningPrayers = new Set(["asr", "maghrib", "isha"]);

export function readFacts({ data, profile, graduate, station }: FactSource): FactReader {
  const { timeZone } = data.meta;
  const day = (moment: number) => formatInZone(moment, timeZone, { dateStyle: "full" });
  const time = (moment: number) => formatInZone(moment, timeZone, { timeStyle: "short" });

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
        .filter((prayer) => eveningPrayers.has(prayer.name))
        .map((prayer) => `${prayerLabels[prayer.name]} ${time(prayer.at)}`)
        .join("، "),
    seat: () =>
      graduate
        ? `المنطقة ${graduate.seat.zone}، الصف ${graduate.seat.row}، المقعد ${graduate.seat.number}`
        : null,
    guestTickets: () => (graduate ? String(graduate.guestTickets) : null),
    gownDay: () =>
      graduate ? day(zonedLocalToEpoch(`${graduate.gownPickupDate}T12:00`, timeZone)) : null,
    marchGroup: () => graduate?.marchGroup ?? null,
    marchOrder: () => (graduate ? String(graduate.collegeOrderInMarch) : null),
    deadline: () =>
      station?.nextDeadline
        ? `${station.nextDeadline.label}: ${day(station.nextDeadline.at)}، ${time(station.nextDeadline.at)}`
        : null,
    summary: () => station?.summary ?? null,
    note: () => station?.note ?? null,
    bring: () => asText(station?.bring.length ? station.bring : undefined),
  };

  return (key) => {
    const [group, field] = key.split(".");
    if (group === "details" && field && profile) {
      return asText(station?.detailsByGender[profile.gender]?.[field]);
    }
    if (group === "guests" && field) return asText(station?.guests?.[field]);
    return namedFacts[key]?.() ?? null;
  };
}
