// The running track's math: markers sit on the lap, inside the drawing, in reading order, and
// the gold progress line ends where today's station is. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import {
  lapProgress,
  laneWidth,
  pointOnTrack,
  stationFraction,
  toPercent,
  trackBox,
} from "@/components/shell/track-geometry";

describe("pointOnTrack", () => {
  it("starts at the bottom right and runs left first, the way Arabic reads", () => {
    const start = pointOnTrack(0);
    const aLittleLater = pointOnTrack(0.05);
    expect(start).toEqual({ x: 300, y: 183 });
    expect(aLittleLater.x).toBeLessThan(start.x);
    expect(aLittleLater.y).toBe(start.y);
  });

  it("reaches the far end of the top straight half way round", () => {
    const halfway = pointOnTrack(0.5);
    expect(halfway.x).toBeCloseTo(100);
    expect(halfway.y).toBeCloseTo(27);
  });

  it("closes the lap where it started", () => {
    expect(pointOnTrack(1)).toEqual(pointOnTrack(0));
  });

  it("keeps the whole lane inside the drawing", () => {
    for (let step = 0; step <= 200; step++) {
      for (const offset of [-laneWidth / 2, laneWidth / 2]) {
        const point = pointOnTrack(step / 200, offset);
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(trackBox.width);
        expect(point.y).toBeGreaterThanOrEqual(0);
        expect(point.y).toBeLessThanOrEqual(trackBox.height);
      }
    }
  });
});

describe("station markers", () => {
  it("spaces 11 stations evenly, away from the start line", () => {
    const fractions = Array.from({ length: 11 }, (_, index) => stationFraction(index, 11));
    expect(fractions[0]).toBeGreaterThan(0);
    expect(fractions[10]).toBeLessThan(1);
    expect(fractions[1] - fractions[0]).toBeCloseTo(1 / 11);
  });

  it("places markers as percentages of the drawing", () => {
    expect(toPercent({ x: 200, y: 105 })).toEqual({ left: "50%", top: "50%" });
  });
});

describe("lapProgress", () => {
  const station = (status: string, isToday = false) => ({ status, isToday });

  it("waits at the start before anything opens", () => {
    expect(lapProgress([station("upcoming", true), station("upcoming")])).toBe(0);
  });

  it("stops on today's station while the journey runs", () => {
    const stations = [station("done"), station("open", true), station("upcoming")];
    expect(lapProgress(stations)).toBeCloseTo(stationFraction(1, 3));
  });

  it("completes the lap once every station is done", () => {
    expect(lapProgress([station("done"), station("done", true)])).toBe(1);
  });
});
