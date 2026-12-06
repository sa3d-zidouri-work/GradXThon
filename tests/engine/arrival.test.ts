// Arrival advisor: the quietest slot of the crowd curve, earliest on a tie. Feature 49.
import { describe, expect, it } from "vitest";
import type { JourneyData, Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getArrivalAdvice, getArrivalOptions } from "@/engine";
import { zonedLocalToEpoch } from "@/lib/time-zone";

const data = getJourneyData();
const at = (local: string) => zonedLocalToEpoch(local, data.meta.timeZone);
const profile: Profile = { gender: "female", collegeCode: "CCM", degree: "bachelor" };

const withArrivals = (arrival: JourneyData["crowd"]["arrival"]): JourneyData => ({
  ...data,
  crowd: { ...data.crowd, arrival },
});

const briefingCurve = withArrivals([
  { time: "16:00", share: 0.1 },
  { time: "17:00", share: 0.25 },
  { time: "18:00", share: 0.35 },
  { time: "19:00", share: 0.2 },
  { time: "19:30", share: 0.1 },
]);

describe("arrival options", () => {
  it("rates each slot against the busiest one and ends it where the next begins", () => {
    expect(getArrivalOptions(briefingCurve)).toEqual([
      { arriveBy: at("2027-04-15T17:00"), crowdLevel: "low", isEstimate: true },
      { arriveBy: at("2027-04-15T18:00"), crowdLevel: "high", isEstimate: true },
      { arriveBy: at("2027-04-15T19:00"), crowdLevel: "high", isEstimate: true },
      { arriveBy: at("2027-04-15T19:30"), crowdLevel: "medium", isEstimate: true },
      { arriveBy: at("2027-04-15T20:00"), crowdLevel: "low", isEstimate: true },
    ]);
  });
});

describe("arrival advice", () => {
  it("picks the earliest of the quietest slots", () => {
    expect(getArrivalAdvice(briefingCurve, profile)).toEqual({
      arriveBy: at("2027-04-15T17:00"),
      crowdLevel: "low",
      isEstimate: true,
    });
  });

  it("follows the data when the quiet slot moves", () => {
    const lateQuiet = withArrivals([
      { time: "17:00", share: 0.5 },
      { time: "18:00", share: 0.4 },
      { time: "19:00", share: 0.1 },
    ]);
    expect(getArrivalAdvice(lateQuiet, profile)?.arriveBy).toBe(at("2027-04-15T20:00"));
  });

  it("gives advice on the organizer data and none without a crowd curve", () => {
    expect(getArrivalAdvice(data, profile)?.arriveBy).toBeLessThanOrEqual(
      data.meta.ceremonyStartsAt,
    );
    expect(getArrivalAdvice(withArrivals([]), profile)).toBeNull();
  });
});
