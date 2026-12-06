// Which stations a graduate sees, what each one says for them, and which one is "today".
// Requirements: show only relevant info; open on today's station (Riyadh time).
// Owner: stream 2 (journey engine).
import type { JourneyData, Profile, Station } from "@/contracts/domain";
import type { StationStatus, StationView } from "@/contracts/engine";

export function getStationStatus(station: Station, now: number): StationStatus {
  if (now < station.opensAt) return "upcoming";
  if (now > station.closesAt) return "done";
  return "open";
}

/**
 * Today's station: among open stations, the one closing soonest (the most urgent);
 * on a tie, the one that opened last. Before everything opens, the first upcoming
 * station; after everything closes, the last station.
 */
export function pickTodayStation(stations: Station[], now: number): Station {
  const open = stations.filter((station) => getStationStatus(station, now) === "open");
  if (open.length > 0) {
    return open.reduce((best, station) => {
      if (station.closesAt !== best.closesAt)
        return station.closesAt < best.closesAt ? station : best;
      return station.opensAt > best.opensAt ? station : best;
    });
  }
  const upcoming = stations
    .filter((station) => getStationStatus(station, now) === "upcoming")
    .sort((a, b) => a.opensAt - b.opensAt);
  return upcoming[0] ?? stations[stations.length - 1];
}

/** All stations as this graduate sees them, in order, with today's station marked. */
export function getStationViews(data: JourneyData, profile: Profile, now: number): StationView[] {
  const today = pickTodayStation(data.stations, now);
  return data.stations.map((station) => ({
    ...station,
    details: station.detailsByGender[profile.gender],
    status: getStationStatus(station, now),
    isToday: station.id === today.id,
  }));
}
