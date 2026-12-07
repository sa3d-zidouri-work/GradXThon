// Tests for the shake that throws the caps (feature 35): ordinary movement never counts,
// a real shake counts once, and a second shake needs a rest in between.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { createShakeDetector, type MotionReading } from "@/components/moments/shake-detector";

/** Readings every 50 ms swinging between +size and -size on x, gravity on z. */
function swings(startAt: number, count: number, size: number): MotionReading[] {
  return Array.from({ length: count }, (_, index) => ({
    x: index % 2 === 0 ? size : -size,
    y: 0,
    z: 9.8,
    at: startAt + index * 50,
  }));
}

const countShakes = (detector: (reading: MotionReading) => boolean, readings: MotionReading[]) =>
  readings.filter((reading) => detector(reading)).length;

describe("shake detector", () => {
  it("ignores a phone carried, turned or set down", () => {
    expect(countShakes(createShakeDetector(), swings(0, 40, 3))).toBe(0);
  });

  it("counts a real shake once", () => {
    expect(countShakes(createShakeDetector(), swings(0, 12, 12))).toBe(1);
  });

  it("needs a rest before the next shake counts", () => {
    const detector = createShakeDetector();
    expect(countShakes(detector, swings(0, 12, 12))).toBe(1);
    expect(countShakes(detector, swings(2000, 12, 12))).toBe(0);
    expect(countShakes(detector, swings(12000, 12, 12))).toBe(1);
  });
});
