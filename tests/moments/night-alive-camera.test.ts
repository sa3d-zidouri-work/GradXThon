// Tests for how "the whole night, alive" plays: the clock runs the night in about a minute
// and a half and slows down for the graduate's own moment, the film camera starts over the
// whole campus and lands on the stage at that moment without jumps, and the name tags come
// from the data. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { buildCameraKeys, cameraAt } from "@/components/moments/night-alive/night-camera";
import { buildNightAlive } from "@/components/moments/night-alive/night-alive-sim";
import { NightClock } from "@/components/moments/night-alive/night-clock";
import { nightLabels } from "@/components/moments/night-alive/night-labels";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();
const graduate = data.graduates[0];
const night = buildNightAlive(data, profileFromGraduate(graduate), graduate, 32);
const yourMoment = night.window.marks.find((mark) => mark.id === "your-moment")!.at;

describe("the night's playback clock", () => {
  it("plays the whole night in under three minutes and slows to a human pace for your moment", () => {
    const clock = new NightClock(night.window, yourMoment);
    let realMs = 0;
    while (clock.isPlaying && realMs < 600_000) {
      clock.advance(16);
      realMs += 16;
    }
    expect(clock.moment).toBe(night.window.to);
    expect(realMs).toBeGreaterThan(60_000);
    expect(realMs).toBeLessThan(180_000);
    expect(clock.speedAt(yourMoment)).toBeLessThanOrEqual(2);
    clock.play();
    expect(clock.moment).toBe(night.window.from);
  });
});

describe("the film camera", () => {
  const keys = buildCameraKeys(data, night);
  const height = (moment: number) => cameraAt(keys, moment, 1.6).position[1];

  it("starts high over the campus and comes down onto the stage at your moment", () => {
    expect(height(night.window.from)).toBeGreaterThan(800);
    const { position } = cameraAt(keys, yourMoment, 1.6);
    const [stageX, stageZ] = data.procession.stageCrossing;
    expect(Math.hypot(position[0] - stageX, position[2] - stageZ)).toBeLessThan(100);
    expect(height(night.window.to)).toBeGreaterThan(800);
  });

  it("never jumps between two moments a simulated minute apart", () => {
    let previous = cameraAt(keys, night.window.from, 1.6).position;
    for (let moment = night.window.from; moment <= night.window.to; moment += 60_000) {
      const { position } = cameraAt(keys, moment, 1.6);
      expect(Math.hypot(...position.map((value, axis) => value - previous[axis]))).toBeLessThan(
        400,
      );
      previous = position;
    }
  });

  it("steps back on tall phone screens", () => {
    const wide = cameraAt(keys, night.window.from, 1.6);
    const tall = cameraAt(keys, night.window.from, 0.46);
    const reach = (shot: typeof wide) =>
      Math.hypot(...shot.position.map((value, axis) => value - shot.target[axis]));
    expect(reach(tall)).toBeGreaterThan(reach(wide));
  });
});

describe("name tags", () => {
  it("names every gate and meeting plaza from the data, the graduate's lot in gold", () => {
    const fills = new Map([["P1", 0.5]]);
    const labels = nightLabels(data, "P1", 3, fills);
    for (const gate of data.meta.gates) {
      expect(labels.some((label) => label.text === gate.name)).toBe(true);
    }
    const yourLot = labels.find((label) => label.id === "lot-P1");
    expect(yourLot?.isYours).toBe(true);
    expect(yourLot?.text).toBe(data.parking.lots.find((lot) => lot.id === "P1")?.name);
  });

  it("tags a category's first lot only once cars arrive, the graduate's own always", () => {
    const empty = nightLabels(data, "P1", 3, new Map());
    expect(empty.some((label) => label.id === "lot-P1")).toBe(true);
    expect(empty.some((label) => label.id === "lot-59")).toBe(false);
    const filling = nightLabels(data, "P1", 3, new Map([["59", 0.8]]));
    expect(filling.find((label) => label.id === "lot-59")?.text).not.toMatch(/[0-9٠-٩]+٪/);
  });
});
