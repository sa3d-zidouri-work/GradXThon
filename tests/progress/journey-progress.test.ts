// The progress bar groups the 11 stations by phase, marks the one on screen and the finished
// ones, and places "today" along the journey. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import { progressPhases, todayAlongJourney } from "@/components/progress/journey-progress";
import { getJourneyData } from "@/data";
import { getStationViews } from "@/engine";

describe("journey progress bar", () => {
  const data = getJourneyData();
  const profile = { gender: "female", collegeCode: "CCM", degree: "bachelor" } as const;
  const zone = data.meta.timeZone;
  const first = data.stations[0];

  it("keeps every station once, in phase groups and journey order", () => {
    const views = getStationViews(data, profile, first.opensAt);
    const phases = progressPhases(views, [], null, zone);
    const orders = phases.flatMap((phase) => phase.segments.map((segment) => segment.order));
    expect(orders).toEqual(data.stations.map((station) => station.order));
    expect(new Set(phases.map((phase) => phase.phase)).size).toBe(phases.length);
  });

  it("marks the station on screen and the finished ones", () => {
    const views = getStationViews(data, profile, first.opensAt);
    const segments = progressPhases(views, [first.id], "seating", zone).flatMap((p) => p.segments);
    expect(segments.find((segment) => segment.id === first.id)?.tone).toBe("done");
    expect(segments.filter((segment) => segment.isCurrent).map((segment) => segment.id)).toEqual([
      "seating",
    ]);
  });

  it("puts today at the start before the journey and at the end after it", () => {
    const before = getStationViews(data, profile, first.opensAt - 86_400_000);
    expect(todayAlongJourney(before, first.opensAt - 86_400_000)).toBe(0);
    const lastClose = Math.max(...data.stations.map((station) => station.closesAt));
    const after = getStationViews(data, profile, lastClose + 1);
    expect(todayAlongJourney(after, lastClose + 1)).toBe(1);
  });

  it("moves forward as the days pass", () => {
    const moments = data.stations.map((station) => station.opensAt + 3_600_000);
    const places = moments.map((moment) =>
      todayAlongJourney(getStationViews(data, profile, moment), moment),
    );
    places.forEach((place) => {
      expect(place).toBeGreaterThan(0);
      expect(place).toBeLessThanOrEqual(1);
    });
    expect(places.at(-1)!).toBeGreaterThan(places[0]);
  });
});
