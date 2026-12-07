// Which stations a graduate sees, what each one says for them, and which one is "today".
// Requirements: show only relevant info; open on today's station (Riyadh time), feature 2;
// the jump points of the time machine, feature 3. Owner: stream 2 (journey engine).
import type { EpochMs, JourneyData, Profile, Station } from "@/contracts/domain";
import type { StationStatus, StationView } from "@/contracts/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { personalizeStation } from "./personal-text";
import { findGraduate } from "./profile";

export function getStationStatus(station: Station, now: number): StationStatus {
  if (now < station.opensAt) return "upcoming";
  if (now > station.closesAt) return "done";
  return "open";
}

/**
 * The journey only moves forward: a station is behind you once any later station (by order)
 * has closed. This keeps long windows, such as invitations or parking, from pulling the
 * graduate back after the rehearsal or once they are seated.
 */
function isBehind(station: Station, stations: Station[], now: number): boolean {
  return stations.some(
    (later) => later.order > station.order && getStationStatus(later, now) === "done",
  );
}

/** The station closing soonest; on a tie, the one that opened last. */
function mostUrgent(stations: Station[]): Station {
  return stations.reduce((best, station) => {
    if (station.closesAt !== best.closesAt) {
      return station.closesAt < best.closesAt ? station : best;
    }
    return station.opensAt > best.opensAt ? station : best;
  });
}

function lastByOrder(stations: Station[]): Station {
  return stations.reduce((last, station) => (station.order > last.order ? station : last));
}

/**
 * Today's station, by three rules:
 * 1. Among open stations that are not behind you, the most urgent one.
 * 2. If none is open, the next station to open.
 * 3. After everything has closed, the last station.
 */
export function pickTodayStation(stations: Station[], now: number): Station {
  const openAhead = stations.filter(
    (station) => getStationStatus(station, now) === "open" && !isBehind(station, stations, now),
  );
  if (openAhead.length > 0) return mostUrgent(openAhead);
  const upcoming = stations
    .filter((station) => getStationStatus(station, now) === "upcoming")
    .sort((a, b) => a.opensAt - b.opensAt);
  return upcoming[0] ?? lastByOrder(stations);
}

/**
 * The first moment each station becomes today's station, for the time machine's "jump to
 * this station" buttons. Today's station can only change when a station opens or closes,
 * so checking those moments is enough. A station that is never today has no entry.
 */
export function getTodayStartTimes(stations: Station[]): Record<string, EpochMs> {
  const turningPoints = [
    ...new Set(stations.flatMap((station) => [station.opensAt, station.closesAt + 1])),
  ].sort((a, b) => a - b);
  const startTimes: Record<string, EpochMs> = {};
  for (const moment of turningPoints) {
    const today = pickTodayStation(stations, moment);
    startTimes[today.id] ??= moment;
  }
  return startTimes;
}

/**
 * All stations as this graduate sees them, in order, with today's station marked and the
 * texts made personal (their seat, their gown day) in the language the data is worded in.
 */
export function getStationViews(
  data: JourneyData,
  profile: Profile,
  now: number,
  language: Language = defaultLanguage,
): StationView[] {
  const today = pickTodayStation(data.stations, now);
  const graduate = findGraduate(data, profile);
  return data.stations.map((station) => {
    const personal = personalizeStation(station, graduate, data.meta.timeZone, language);
    return {
      ...personal,
      details: personal.detailsByGender[profile.gender],
      status: getStationStatus(station, now),
      isToday: station.id === today.id,
    };
  });
}
