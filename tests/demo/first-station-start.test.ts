// "Start at station 1" enters as the organizers' first sample graduate, on a moment when
// station 1 is today's station. Organizers' pitch order, step 2. Owner: integration (demo).
import { describe, expect, it } from "vitest";
import { firstStationStart } from "@/components/demo/first-station-start";
import { getJourneyData } from "@/data";
import { pickTodayStation } from "@/engine";

const data = getJourneyData();

describe("start at station 1", () => {
  const start = firstStationStart(data)!;

  it("uses the first graduate in the organizers' data", () => {
    expect(start.profile.graduateId).toBe(data.graduates[0].id);
  });

  it("lands on a moment when station 1 is today's station", () => {
    expect(start.stationId).toBe(data.stations.find((station) => station.order === 1)!.id);
    expect(pickTodayStation(data.stations, start.moment).id).toBe(start.stationId);
  });
});
