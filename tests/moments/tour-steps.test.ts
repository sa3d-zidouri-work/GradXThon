// The judge tour visits all 11 stations in order, each on a day it is open, glides down to the
// stations with a scene, lingers on the ceremony finale and fits in about two minutes.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { tourNote } from "@/components/moments/tour/tour-notes";
import { closingTourSteps, isSameDay, planTourSteps } from "@/components/moments/tour/tour-steps";
import { getJourneyData } from "@/data";
import { getStationStatus, getTodayStartTimes, pickTodayStation } from "@/engine";

const data = getJourneyData();
const withScenes = ["invitations", "seating", "procession", "after"];
const steps = planTourSteps(data, withScenes);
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
    const procession = steps.find((step) => step.stationId === "procession")!;
    const gownPickup = steps.find((step) => step.stationId === "gown-pickup")!;
    expect(procession.seconds).toBeGreaterThan(gownPickup.seconds);
    expect(isSameDay(procession.moment, data.meta.ceremonyStartsAt, data.meta.timeZone)).toBe(true);
  });

  it("glides down only on the stations that have a scene, and gives them longer", () => {
    for (const step of steps) {
      expect(step.focus).toBe(withScenes.includes(step.stationId) ? "see" : "top");
    }
    const seating = steps.find((step) => step.stationId === "seating")!;
    const gownPickup = steps.find((step) => step.stationId === "gown-pickup")!;
    expect(seating.seconds).toBeGreaterThan(gownPickup.seconds);
  });

  it("tells judges what to notice on every station", () => {
    for (const step of steps) expect(step.note).toBe(tourNote(step.stationId));
    expect(steps.every((step) => step.note)).toBe(true);
  });

  it("fits in about two minutes with the stations that have a scene or panel today", () => {
    const withMaps = ["invitations", "parking", "buses", "gate", "seating", "procession", "after"];
    const tour = planTourSteps(data, withMaps);
    const seconds = tour.reduce((total, step) => total + step.seconds, 0);
    expect(seconds).toBeLessThanOrEqual(130);
  });
});

describe("judge tour closing steps", () => {
  const last = steps[steps.length - 1];
  const closing = closingTourSteps(last, { phone: "phone", unique: "unique" });

  it("shows the phone QR, then the closing screen, on the last station's moment", () => {
    expect(closing.map((step) => step.screen)).toEqual(["phone", "unique"]);
    expect(closing.every((step) => step.moment === last.moment)).toBe(true);
  });
});
