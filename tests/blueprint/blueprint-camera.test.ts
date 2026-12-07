// The blueprint camera frames places, flies between stations (pulling back to travel) and
// picks tidy scale-bar lengths. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import {
  cameraBetween,
  easeInOut,
  flightMs,
  frameGround,
  scaleBarMeters,
} from "@/components/blueprint/blueprint-camera";

describe("blueprint camera", () => {
  it("frames points with room around them and never closer than the minimum", () => {
    const camera = frameGround(
      [
        [0, 0],
        [100, 40],
      ],
      { padding: 0.5, minSpan: 10 },
    );
    expect(camera).toMatchObject({ x: 50, y: 20, span: 150 });
    expect(frameGround([[5, 5]], { minSpan: 30 }).span).toBe(30);
  });

  it("starts and ends exactly on the two cameras", () => {
    const from = { x: 0, y: 0, span: 800, tilt: 30, spin: -10 };
    const to = { x: -60, y: 0, span: 40, tilt: 50, spin: 20 };
    expect(cameraBetween(from, to, 0)).toEqual(from);
    expect(cameraBetween(from, to, 1)).toEqual(to);
  });

  it("pulls back mid-way on a long trip", () => {
    const from = { x: 0, y: 0, span: 200, tilt: 30, spin: 0 };
    const to = { x: 900, y: 0, span: 200, tilt: 30, spin: 0 };
    expect(cameraBetween(from, to, 0.5).span).toBeGreaterThan(200);
    expect(flightMs(from, to)).toBeGreaterThan(flightMs(from, { ...to, x: 20 }));
  });

  it("eases in and out", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.1)).toBeLessThan(0.1);
  });

  it("picks 1, 2 or 5 times a power of ten for the scale bar", () => {
    expect(scaleBarMeters(47)).toBe(50);
    expect(scaleBarMeters(180)).toBe(200);
    expect(scaleBarMeters(1.3)).toBe(1);
  });
});
