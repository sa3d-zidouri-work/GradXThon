// The dates a graduate keeps: the rehearsal, the ceremony, their own gown pickup day, and
// every deadline in the stations, without repeats. Titles and notes come from the stations
// in the data, in the data's language; the two fixed titles follow the chosen language.
// Plain TypeScript, tested. Feature 27 (add to calendar).
// Owner: stream 4 (moments, sharing and offline).
import type { Graduate, JourneyData, Station } from "@/contracts/domain";
import { pickTodayStation } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { zonedLocalToEpoch } from "@/lib/time-zone";

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: number;
  endsAt: number;
  /** True for a whole-day event (startsAt and endsAt are midnights in the data's time zone). */
  allDay: boolean;
  location: string;
  description: string;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const DEADLINE_MINUTES = 15;

export function journeyCalendarEvents(
  data: JourneyData,
  graduate: Graduate | null,
  language: Language = defaultLanguage,
): CalendarEvent[] {
  const { meta } = data;
  const { batch } = meta;
  // The station that matters at a moment is the one the journey opens on at that moment.
  const stationAt = (moment: number) => pickTodayStation(data.stations, moment);
  const rehearsal = stationAt(meta.rehearsal.startsAt);
  const ceremony = stationAt(meta.ceremonyStartsAt);
  const fixed: CalendarEvent[] = [
    {
      id: "rehearsal",
      title: translate(language, "share.calendarRehearsalTitle", { title: rehearsal.title, batch }),
      startsAt: meta.rehearsal.startsAt,
      endsAt: meta.rehearsal.endsAt,
      allDay: false,
      location: meta.venue,
      description: rehearsal.summary,
    },
    {
      id: "ceremony",
      title: translate(language, "share.calendarCeremonyTitle", { batch }),
      startsAt: meta.ceremonyStartsAt,
      endsAt: Math.max(ceremony.closesAt, meta.ceremonyStartsAt + 60 * MINUTE),
      allDay: false,
      location: meta.venue,
      description: ceremony.summary,
    },
  ];
  if (graduate) fixed.push(gownPickupDay(graduate, data, stationAt));
  const isCovered = (moment: number) =>
    fixed.some((event) => !event.allDay && moment >= event.startsAt && moment <= event.endsAt);
  const deadlines = deadlineEvents(data.stations).filter((event) => !isCovered(event.startsAt));
  return [...fixed, ...deadlines].sort((a, b) => a.startsAt - b.startsAt);
}

function gownPickupDay(
  graduate: Graduate,
  data: JourneyData,
  stationAt: (moment: number) => Station,
): CalendarEvent {
  const startsAt = zonedLocalToEpoch(`${graduate.gownPickupDate}T00:00`, data.meta.timeZone);
  const station = stationAt(startsAt + DAY / 2);
  return {
    id: "gown-pickup-day",
    title: station.title,
    startsAt,
    endsAt: startsAt + DAY,
    allDay: true,
    location: graduate.gownPickupLocation,
    description: [station.summary, ...station.bring].join("\n"),
  };
}

/** One event per deadline moment; when stations share a moment, the later station names it. */
function deadlineEvents(stations: Station[]): CalendarEvent[] {
  const byMoment = new Map<number, { label: string; station: Station }>();
  for (const station of [...stations].sort((a, b) => a.order - b.order)) {
    if (station.nextDeadline) {
      byMoment.set(station.nextDeadline.at, { label: station.nextDeadline.label, station });
    }
  }
  return [...byMoment.entries()].map(([at, { label, station }]) => ({
    id: `deadline-${station.id}`,
    title: label,
    startsAt: at,
    endsAt: at + DEADLINE_MINUTES * MINUTE,
    allDay: false,
    location: station.location,
    description: `${station.title}: ${station.summary}`,
  }));
}
