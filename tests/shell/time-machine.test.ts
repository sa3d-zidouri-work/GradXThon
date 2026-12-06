// The time machine's range and quick stops come from the data, and each station stop lands on
// a moment where that station is today's. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import {
  clampToRange,
  eveningStops,
  stationStops,
  timeMachineRange,
} from "@/components/shell/time-machine-stops";
import { getJourneyData } from "@/data";
import { pickTodayStation } from "@/engine";

describe("time machine", () => {
  const { stations, meta } = getJourneyData();
  const range = timeMachineRange(stations);

  it("spans every station, from before the first opens to when the last closes", () => {
    for (const station of stations) {
      expect(station.opensAt).toBeGreaterThan(range.first);
      expect(station.closesAt).toBeLessThanOrEqual(range.last);
    }
  });

  it("keeps a moment inside the range", () => {
    expect(clampToRange(range.first - 1, range)).toBe(range.first);
    expect(clampToRange(range.last + 1, range)).toBe(range.last);
    expect(clampToRange(range.first + 5, range)).toBe(range.first + 5);
  });

  it("jumps to a moment where the chosen station is today's", () => {
    const stops = stationStops(stations);
    expect(stops.length).toBeGreaterThan(0);
    for (const stop of stops) {
      const today = pickTodayStation(stations, stop.at);
      expect(today.order).toBe(stop.order);
    }
  });

  it("offers the rehearsal and the ceremony, in time order", () => {
    const [rehearsal, ceremony] = eveningStops(meta);
    expect(rehearsal.at).toBe(meta.rehearsal.startsAt);
    expect(ceremony.at).toBe(meta.ceremonyStartsAt);
    expect(rehearsal.at).toBeLessThan(ceremony.at);
  });
});
