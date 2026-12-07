// Tests for the 3D night film's route strip: two corners per point, one each side of the
// line, the meters along the path at each, and corners mitred so a bend keeps its width.
// Owner: stream 4 (moments).
import { describe, expect, it } from "vitest";
import { routeStrip } from "@/components/moments/night-film/night-route-strip";

describe("route strip", () => {
  it("puts a corner each side of a straight line, counting meters along it", () => {
    const strip = routeStrip([
      [0, 0],
      [10, 0],
    ]);
    expect([...strip.centers]).toEqual([0, 0, 0, 0, 0, 0, 10, 0, 0, 10, 0, 0]);
    // Adding 0 turns -0 into 0, so the sides compare as plain numbers.
    expect([...strip.sides].map((value) => value + 0)).toEqual([0, 1, 0, -1, 0, 1, 0, -1]);
    expect([...strip.along]).toEqual([0, 0, 10, 10]);
    expect([...strip.across]).toEqual([1, -1, 1, -1]);
    expect(strip.indices).toEqual([0, 2, 1, 1, 2, 3]);
    expect(strip.length).toBe(10);
  });

  it("mitres a right-angle bend so the strip keeps its width", () => {
    const strip = routeStrip([
      [0, 0],
      [10, 0],
      [10, 5],
    ]);
    const [x, z] = [strip.sides[4], strip.sides[5]];
    expect(Math.hypot(x, z)).toBeCloseTo(Math.SQRT2);
    expect(strip.along[2]).toBe(10);
    expect(strip.along[4]).toBe(15);
    expect(strip.indices).toHaveLength(12);
  });

  it("caps the mitre on a hairpin and survives repeated points", () => {
    const hairpin = routeStrip([
      [0, 0],
      [10, 0],
      [0, 0.1],
    ]);
    expect(Math.hypot(hairpin.sides[4], hairpin.sides[5])).toBeLessThanOrEqual(2.5 + 1e-6);
    const repeated = routeStrip([
      [0, 0],
      [0, 0],
      [0, 8],
    ]);
    expect([...repeated.sides].every(Number.isFinite)).toBe(true);
    expect(repeated.length).toBe(8);
  });
});
