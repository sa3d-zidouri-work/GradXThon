// The engine opens on the right station for every graduate, on the days that matter.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { getStationViews, pickTodayStation, profileFromGraduate } from "@/engine";
import { zonedLocalToEpoch } from "@/lib/time-zone";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);

describe("today's station", () => {
  it.each([
    ["2027-03-01T10:00", "graduation-status"],
    ["2027-03-30T10:00", "graduation-status"],
    ["2027-04-05T10:00", "gown-pickup"],
    ["2027-04-14T21:00", "rehearsal"],
    ["2027-04-15T18:00", "gate"],
    ["2027-04-15T20:30", "certificate"],
    ["2027-05-10T10:00", "after"],
  ])("at %s Riyadh time it is %s", (local, expected) => {
    expect(pickTodayStation(data.stations, at(local)).id).toBe(expected);
  });
});

describe("station views for every mock graduate", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s sees 11 stations, exactly one of them today, with their own gender's details",
    (_id, graduate) => {
      const profile = profileFromGraduate(graduate);
      const views = getStationViews(data, profile, at("2027-04-15T18:00"));
      expect(views).toHaveLength(11);
      expect(views.filter((view) => view.isToday)).toHaveLength(1);
      const gate = views.find((view) => view.id === "gate");
      expect(gate?.details).toEqual(gate?.detailsByGender[graduate.gender]);
    },
  );
});
