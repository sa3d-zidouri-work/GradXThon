// The phone compass math: a point in the stadium frame lands where the frame's bearing says,
// and the bearing and distance back to it come out right. Feature 32. Owner: stream 7.
import { describe, expect, it } from "vitest";
import { minutesText } from "@/components/exit/minutes-text";
import { bearingBetween, frameToLatLon, metersBetween } from "@/components/exit/compass-math";

const origin = { latitude: 26.3077, longitude: 50.1517 };

describe("compass math", () => {
  it("puts the field center at the origin", () => {
    expect(frameToLatLon([0, 0], origin, 70)).toEqual(origin);
  });

  it.each([
    [[1000, 0], 70],
    [[0, 1000], 160],
    [[-1000, 0], 250],
  ] as const)("a point at %j lies at bearing %i", (point, bearing) => {
    const place = frameToLatLon([point[0], point[1]], origin, 70);
    expect(bearingBetween(origin, place)).toBeCloseTo(bearing, 1);
    expect(metersBetween(origin, place)).toBeCloseTo(1000, 0);
  });
});

describe("minutes text", () => {
  it.each([
    [1, "دقيقة واحدة"],
    [2, "دقيقتان"],
    [5, "5 دقائق"],
    [27, "27 دقيقة"],
  ])("%i minutes reads %s", (count, words) => expect(minutesText("ar", count)).toBe(words));

  it.each([
    [1, "1 minute"],
    [27, "27 minutes"],
  ])("%i minutes reads %s in English", (count, words) =>
    expect(minutesText("en", count)).toBe(words),
  );
});
