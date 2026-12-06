// The engine opens on the right station for every graduate, on every day of the journey,
// and the journey never moves backward. Feature 2, logic for feature 3.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import {
  getStationViews,
  getTodayStartTimes,
  pickTodayStation,
  profileFromGraduate,
} from "@/engine";
import { zonedLocalToEpoch } from "@/lib/time-zone";
import { hours, stationAt } from "./fixtures";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);
const HALF_HOUR = 1_800_000;

/** Every half hour from two days before the first station to two days after the last. */
function journeyMoments(): number[] {
  const first = Math.min(...data.stations.map((station) => station.opensAt)) - 96 * HALF_HOUR;
  const last = Math.max(...data.stations.map((station) => station.closesAt)) + 96 * HALF_HOUR;
  const moments = [];
  for (let moment = first; moment <= last; moment += HALF_HOUR) moments.push(moment);
  return moments;
}

describe("today's station on the organizer data (Riyadh time)", () => {
  it.each([
    ["2027-03-01T10:00", "graduation-status", "before anything opens: the first station"],
    ["2027-03-30T10:00", "graduation-status", "the status deadline comes first"],
    ["2027-04-02T10:00", "gown-schedule", "status closed, gown booking is next"],
    ["2027-04-05T10:00", "gown-pickup", "same closing time: the one that opened last"],
    ["2027-04-09T10:00", "invitations", "only invitations are open"],
    ["2027-04-12T10:00", "rehearsal", "the rehearsal closes before invitations"],
    ["2027-04-14T21:00", "rehearsal", "rehearsal night"],
    ["2027-04-14T23:00", "parking", "after the rehearsal, invitations are behind you"],
    ["2027-04-15T09:00", "parking", "ceremony morning"],
    ["2027-04-15T13:00", "buses", "buses run until the gathering time"],
    ["2027-04-15T18:00", "gate", "walking to the gate"],
    ["2027-04-15T19:30", "seating", "seated: parking is behind you"],
    ["2027-04-15T20:30", "certificate", "the ceremony"],
    ["2027-04-15T22:45", "after", "the ceremony is over: seating is behind you"],
    ["2027-05-10T10:00", "after", "after everything closes: the last station"],
  ])("at %s it is %s (%s)", (local, expected) => {
    expect(pickTodayStation(data.stations, at(local)).id).toBe(expected);
  });

  it("follows Riyadh time, not UTC: gown pickup opens at 08:30 in Riyadh (05:30 UTC)", () => {
    expect(pickTodayStation(data.stations, at("2027-04-04T08:29")).id).toBe("gown-schedule");
    expect(pickTodayStation(data.stations, at("2027-04-04T08:30")).id).toBe("gown-pickup");
    expect(at("2027-04-04T08:30")).toBe(Date.UTC(2027, 3, 4, 5, 30));
  });

  it("never moves backward through the journey", () => {
    let furthest = 0;
    for (const moment of journeyMoments()) {
      const order = pickTodayStation(data.stations, moment).order;
      expect(order).toBeGreaterThanOrEqual(furthest);
      furthest = order;
    }
  });

  it("never shows a station as done while today's station comes before it", () => {
    for (const moment of journeyMoments()) {
      const views = getStationViews(
        data,
        { gender: "male", collegeCode: "CCM", degree: "bachelor" },
        moment,
      );
      const today = views.find((view) => view.isToday)!;
      const laterDone = views.filter((view) => view.order > today.order && view.status === "done");
      expect(laterDone).toEqual([]);
    }
  });
});

describe("the rules on hand-made stations", () => {
  it("prefers the open station closing soonest", () => {
    const stations = [stationAt("long", 1, 0, 100), stationAt("short", 2, 10, 20)];
    expect(pickTodayStation(stations, hours(15)).id).toBe("short");
  });

  it("skips a long station once a later station has closed", () => {
    const stations = [
      stationAt("invitations", 1, 0, 100),
      stationAt("rehearsal", 2, 10, 20),
      stationAt("parking", 3, 10, 120),
    ];
    expect(pickTodayStation(stations, hours(30)).id).toBe("parking");
  });

  it("shows the next station to open when nothing open is ahead of you", () => {
    const stations = [
      stationAt("long", 1, 0, 100),
      stationAt("short", 2, 10, 20),
      stationAt("later", 3, 40, 50),
    ];
    expect(pickTodayStation(stations, hours(30)).id).toBe("later");
  });

  it("shows the last station by order once everything has closed", () => {
    const stations = [stationAt("b", 2, 0, 10), stationAt("a", 1, 0, 20)];
    expect(pickTodayStation(stations, hours(50)).id).toBe("b");
  });
});

describe("time machine jump points", () => {
  const startTimes = getTodayStartTimes(data.stations);

  it("gives every one of the 11 stations its turn as today's station, in order", () => {
    const ordered = [...data.stations].sort((a, b) => startTimes[a.id] - startTimes[b.id]);
    expect(ordered.map((station) => station.order)).toEqual(data.stations.map((s) => s.order));
  });

  it("lands exactly on that station when the time machine jumps there", () => {
    for (const station of data.stations) {
      expect(pickTodayStation(data.stations, startTimes[station.id]).id).toBe(station.id);
    }
  });

  it("jumps to parking the moment the rehearsal ends", () => {
    expect(startTimes.parking).toBe(at("2027-04-14T22:00") + 1);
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
