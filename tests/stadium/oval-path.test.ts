// The stadium oval: straights and curves meet without gaps, normals point away from the
// field, and points spread along it stay on it. Feature 11. Owner: stream 5.
import { describe, expect, it } from "vitest";
import {
  ovalLength,
  ovalOutline,
  ovalPartPoints,
  ovalParts,
  pointsAlongOval,
} from "@/three/stadium/oval-path";

const halfStraight = 42.195;
const radius = 36.5;

/** Distance from the nearest point of the oval's center line (the segment between curves). */
function distanceFromSpine(x: number, z: number): number {
  const spineX = Math.max(-halfStraight, Math.min(halfStraight, x));
  return Math.hypot(x - spineX, z);
}

describe("oval parts", () => {
  it("join end to end all the way around", () => {
    const parts = ovalParts.map((part) => ovalPartPoints(part, halfStraight, radius, 12));
    parts.forEach((points, index) => {
      const next = parts[(index + 1) % parts.length];
      const end = points[points.length - 1];
      expect(end.x).toBeCloseTo(next[0].x, 6);
      expect(end.z).toBeCloseTo(next[0].z, 6);
    });
  });

  it("put every point at the radius, with the outward direction of length 1", () => {
    for (const part of ovalParts) {
      for (const point of ovalPartPoints(part, halfStraight, radius, 12)) {
        expect(distanceFromSpine(point.x, point.z)).toBeCloseTo(radius, 6);
        expect(Math.hypot(point.outX, point.outZ)).toBeCloseTo(1, 6);
        const pushed = distanceFromSpine(point.x + point.outX, point.z + point.outZ);
        expect(pushed).toBeCloseTo(radius + 1, 6);
      }
    }
  });

  it("put the north straight at -z and the south straight at +z", () => {
    expect(ovalPartPoints("north", halfStraight, radius)[0].z).toBe(-radius);
    expect(ovalPartPoints("south", halfStraight, radius)[0].z).toBe(radius);
  });
});

describe("points along the oval", () => {
  it("match the oval's length and stay on it", () => {
    const spacing = 2;
    const points = pointsAlongOval(halfStraight, radius, spacing);
    expect(points.length).toBe(Math.round(ovalLength(halfStraight, radius) / spacing));
    for (const point of points) {
      expect(distanceFromSpine(point.x, point.z)).toBeCloseTo(radius, 6);
    }
  });

  it("make a closed outline without repeating the first point", () => {
    const outline = ovalOutline(halfStraight, radius, 8);
    // Each part gives all its points but its last, which is the next part's first.
    expect(outline).toHaveLength(1 + 8 + 1 + 8);
    expect(outline[0]).not.toEqual(outline[outline.length - 1]);
  });
});
