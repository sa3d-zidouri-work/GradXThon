// Tests for the night film's timeline: it opens on the establishing shot, flies to each shot
// while the night's clock ticks forward, walks the path during the hold, ends on the whole
// route, and with reduced motion cuts instead of flying. Owner: stream 4 (moments).
import { describe, expect, it } from "vitest";
import {
  buildTimeline,
  finaleMs,
  frameAt,
  holdMs,
  introMs,
  shotStartsAt,
} from "@/components/moments/night-film/night-timeline";

const camera = (x: number) => ({ x, y: 0, span: 200, tilt: 30, spin: 0 });
const cameras = [camera(0), camera(500), camera(900), camera(400)];
const clocks = [1000, 1000, 61_000, 61_000];

describe("night timeline", () => {
  const timeline = buildTimeline(cameras, clocks);

  it("starts on the establishing shot and ends on the whole route", () => {
    expect(frameAt(timeline, 0)).toMatchObject({ shotIndex: -1, camera: cameras[0] });
    expect(frameAt(timeline, timeline.totalMs)).toMatchObject({ shotIndex: 2, walked: 1 });
    expect(timeline.totalMs).toBeGreaterThan(introMs + 2 * holdMs + finaleMs);
  });

  it("ticks the clock during a flight and walks the path during the hold", () => {
    const second = timeline.parts[2];
    const midFlight = frameAt(timeline, second.startsAt + second.flight / 2);
    expect(midFlight.shotIndex).toBe(1);
    expect(midFlight.walked).toBe(0);
    expect(midFlight.clock).toBeGreaterThan(1000);
    expect(midFlight.clock).toBeLessThan(61_000);
    const holding = frameAt(timeline, second.startsAt + second.flight + holdMs * 0.4);
    expect(holding.walked).toBeCloseTo(0.5);
    expect(holding.camera).toEqual(cameras[2]);
  });

  it("jumps to a shot's flight", () => {
    expect(shotStartsAt(timeline, -1)).toBe(0);
    expect(frameAt(timeline, shotStartsAt(timeline, 1)).shotIndex).toBe(1);
  });

  it("cuts and shows whole walks when motion is reduced", () => {
    const calm = buildTimeline(cameras, clocks, true);
    expect(calm.parts.every((part) => part.flight === 0)).toBe(true);
    expect(frameAt(calm, shotStartsAt(calm, 0) + 10).walked).toBe(1);
  });
});
