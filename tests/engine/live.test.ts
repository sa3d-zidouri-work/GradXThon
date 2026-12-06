// The ceremony night clock and live mode: every phase starts when the data says, in order.
// Feature 42.
import { describe, expect, it } from "vitest";
import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getCeremonyNight, getLivePhase, getProcessionLineUp } from "@/engine";
import { zonedLocalToEpoch } from "@/lib/time-zone";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);

/** The organizer data with a quick procession (1 s each), so it ends before 22:30. */
const quickNight: JourneyData = {
  ...data,
  procession: { ...data.procession, startOffsetMinutes: 40, paceSecondsPerGraduate: 1 },
  crowd: {
    ...data.crowd,
    arrival: [
      { time: "16:00", share: 0.4 },
      { time: "19:30", share: 0.6 },
    ],
    exit: { ...data.crowd.exit, transferMinutes: 90 },
  },
};

describe("ceremony night clock", () => {
  it("puts every moment of the night in order on the organizer data", () => {
    const night = getCeremonyNight(data);
    const moments = [
      night.gatesOpenAt,
      night.lastArrivalsAt,
      night.startsAt,
      night.processionStartsAt,
      night.processionEndsAt,
      night.endsAt,
      night.transferEndsAt,
    ];
    expect(moments).toEqual([...moments].sort((a, b) => a - b));
  });

  it("reads each moment from the data", () => {
    expect(getCeremonyNight(quickNight)).toEqual({
      gatesOpenAt: at("2027-04-15T16:00"),
      lastArrivalsAt: at("2027-04-15T19:30"),
      startsAt: at("2027-04-15T20:00"),
      processionStartsAt: at("2027-04-15T20:40"),
      processionEndsAt: at("2027-04-15T20:40") + getProcessionLineUp(data).length * 1000,
      endsAt: at("2027-04-15T22:30"),
      transferEndsAt: at("2027-04-16T00:00"),
    });
  });

  it("ends the ceremony with the procession when the line runs past the ceremony station", () => {
    const slowNight = {
      ...quickNight,
      procession: { ...quickNight.procession, paceSecondsPerGraduate: 10 },
    };
    const night = getCeremonyNight(slowNight);
    expect(night.endsAt).toBe(night.processionEndsAt);
    expect(night.endsAt).toBeGreaterThan(at("2027-04-15T22:30"));
  });
});

describe("live phase", () => {
  it.each([
    ["2027-04-10T20:00", "before"],
    ["2027-04-15T15:59", "before"],
    ["2027-04-15T16:00", "gates-open"],
    ["2027-04-15T19:29", "gates-open"],
    ["2027-04-15T19:30", "seated"],
    ["2027-04-15T20:00", "speeches"],
    ["2027-04-15T20:39", "speeches"],
    ["2027-04-15T20:40", "procession"],
    ["2027-04-15T22:29", "procession"],
    ["2027-04-15T22:30", "exit"],
    ["2027-04-15T23:59", "exit"],
    ["2027-04-16T00:00", "after"],
    ["2027-05-01T12:00", "after"],
  ])("at %s Riyadh time it is %s", (local, phase) => {
    expect(getLivePhase(quickNight, at(local))).toBe(phase);
  });

  it("is off (before) for every day before ceremony day on the organizer data", () => {
    expect(getLivePhase(data, at("2027-04-14T21:00"))).toBe("before");
  });
});
