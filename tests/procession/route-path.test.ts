// The procession route is walked at the right length, in the right direction, and knows
// where the stage crossing falls on it. Feature 10. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { createRoutePath } from "@/three/procession/route-path";

// A 10 x 20 rectangle walked counter-clockwise from its south-east corner, like the track.
const rectangle = createRoutePath(
  [
    [10, 10],
    [10, -10],
    [0, -10],
    [0, 10],
    [10, 10],
  ],
  [-3, 0],
);

describe("route path", () => {
  it("measures the whole route", () => {
    expect(rectangle.length).toBe(60);
    expect(rectangle.start).toEqual([10, 10]);
    expect(rectangle.end).toEqual([10, 10]);
  });

  it("finds the point and heading at any distance", () => {
    expect(rectangle.pointAt(5)).toMatchObject({ x: 10, z: 5 });
    expect(rectangle.pointAt(5).heading).toBeCloseTo(Math.PI);
    expect(rectangle.pointAt(25)).toMatchObject({ x: 5, z: -10 });
    expect(rectangle.pointAt(25).heading).toBeCloseTo(-Math.PI / 2);
  });

  it("stays on the route before the start and after the end", () => {
    expect(rectangle.pointAt(-4)).toMatchObject({ x: 10, z: 10 });
    expect(rectangle.pointAt(99)).toMatchObject({ x: 10, z: 10 });
  });

  it("places the stage crossing at the closest point of the route", () => {
    expect(rectangle.stageDistance).toBe(40);
  });

  it("skips repeated points instead of dividing by zero", () => {
    const repeated = createRoutePath(
      [
        [0, 0],
        [0, 0],
        [0, 8],
      ],
      [0, 4],
    );
    expect(repeated.length).toBe(8);
    expect(repeated.pointAt(4)).toMatchObject({ x: 0, z: 4 });
  });
});
