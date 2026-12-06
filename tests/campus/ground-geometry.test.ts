// The campus geometry helpers: walking along a bus path, finding the stadium building, and
// turning the stadium frame into a north-up map. Feature 16. Owner: stream 7.
import { describe, expect, it } from "vitest";
import { northUpProjection } from "@/components/exit/map-projection";
import { isInside, pathLength, pathPieces, pointAlongPath } from "@/three/campus/ground-geometry";

const path: [number, number][] = [
  [0, 0],
  [30, 0],
  [30, 40],
];

describe("paths", () => {
  it("measures a path", () => expect(pathLength(path)).toBe(70));

  it("finds the point at a distance along it", () => {
    expect(pointAlongPath(path, 10).point).toEqual([10, 0]);
    expect(pointAlongPath(path, 50).point).toEqual([30, 20]);
    expect(pointAlongPath(path, 500).point).toEqual([30, 40]);
  });
});

describe("outlines", () => {
  const square: [number, number][] = [
    [-10, -10],
    [10, -10],
    [10, 10],
    [-10, 10],
  ];
  it("knows the field center is inside the stadium outline", () => {
    expect(isInside([0, 0], square)).toBe(true);
    expect(isInside([20, 0], square)).toBe(false);
  });
});

describe("north-up map", () => {
  it("leaves the map as is when +x already points east", () => {
    const [x, y] = northUpProjection(90)([100, 0]);
    expect(x).toBeCloseTo(100);
    expect(y).toBeCloseTo(0);
  });

  it("points +x up and to the right when it faces east-north-east", () => {
    const [x, y] = northUpProjection(70)([100, 0]);
    expect(x).toBeGreaterThan(0);
    expect(y).toBeLessThan(0);
  });
});

describe("route pieces", () => {
  it("cuts a long route into pieces that cover it end to end", () => {
    const route: [number, number][] = [
      [0, 0],
      [1000, 0],
    ];
    const pieces = pathPieces(route, 250);
    expect(pieces).toHaveLength(4);
    expect(pieces[0][0]).toEqual([0, 0]);
    expect(pieces.at(-1)?.at(-1)).toEqual([1000, 0]);
  });
});
