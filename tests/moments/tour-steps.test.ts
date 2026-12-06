// The judge tour visits all 11 stations in order, each on a day it is open, and lingers on the
// ceremony finale. Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { isSameDay, planTourSteps } from "@/components/moments/tour/tour-steps";
import { getJourneyData } from "@/data";
import { getStationStatus, getTodayStartTimes, pickTodayStation } from "@/engine";

const data = getJourneyData();
const steps = planTourSteps(data);
const stationOf = (id: string) => data.stations.find((station) => station.id === id)!;

describe("judge tour steps", () => {
  it("visits every station once, in order", () => {
    expect(steps.map((step) => step.stationId)).toEqual(data.stations.map((station) => station.id));
  });

  it("shows each station on a moment when it is open", () => {
    for (const step of steps) {
      expect(getStationStatus(stationOf(step.stationId), step.moment)).toBe("open");
    }
  });

  it("lands on today's station whenever the station is ever today", () => {
    const startTimes = getTodayStartTimes(data.stations);
    for (const step of steps.filter((candidate) => candidate.stationId in startTimes)) {
      expect(pickTodayStation(data.stations, step.moment).id).toBe(step.stationId);
    }
  });

  it("gives the ceremony finale more time than an ordinary station", () => {
    const certificate = steps.find((step) => step.stationId === "certificate")!;
    const gownPickup = steps.find((step) => step.stationId === "gown-pickup")!;
    expect(certificate.seconds).toBeGreaterThan(gownPickup.seconds);
    expect(isSameDay(certificate.moment, data.meta.ceremonyStartsAt, data.meta.timeZone)).toBe(
      true,
    );
  });
});
