// The journey list labels each station in plain words and groups stations by phase, using
// the organizers' data. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import { countCompleted, describeStation, groupByPhase } from "@/components/shell/station-status";
import { getJourneyData } from "@/data";
import { getStationViews } from "@/engine";

describe("journey list status", () => {
  const data = getJourneyData();
  const profile = { gender: "female", collegeCode: "CCM", degree: "bachelor" } as const;
  const firstOpen = data.stations[0].opensAt + 60_000;
  const views = getStationViews(data, profile, firstOpen);
  const zone = data.meta.timeZone;

  it("marks today's open station as needed now", () => {
    const today = views.find((station) => station.isToday)!;
    expect(describeStation(today, false, zone)).toEqual({ tone: "now", label: "مطلوبة الآن" });
  });

  it("says a finished station is done, whatever its dates", () => {
    expect(describeStation(views[5], true, zone).tone).toBe("done");
  });

  it("gives an upcoming station the day it opens", () => {
    const later = views.find((station) => station.status === "upcoming" && !station.isToday)!;
    const line = describeStation(later, false, zone);
    expect(line.tone).toBe("later");
    expect(line.label).toMatch(/^تفتح /);
  });

  it("counts only the stations the graduate finished", () => {
    expect(countCompleted(views, [views[0].id, "not-a-station"])).toBe(1);
  });

  it("keeps the phases in journey order and every station once", () => {
    const groups = groupByPhase(views);
    expect(groups.map((group) => group.phase)).toEqual([
      ...new Set(data.stations.map((station) => station.phase)),
    ]);
    expect(groups.flatMap((group) => group.stations)).toHaveLength(data.stations.length);
  });
});
