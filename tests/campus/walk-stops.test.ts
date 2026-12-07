// Walk mode's camera: it keeps eye height above the stadium bowl, so the walk from the gate to
// your seat looks over the bank and the stands instead of into them. Feature 18. Owner: stream 7.
import { describe, expect, it } from "vitest";
import { stadiumGroundHeight } from "@/three/campus/stadium-ground";
import { walkStops } from "@/three/campus/walk-stops";
import { stands, standsBackRadius, standsTopHeight } from "@/three/stadium/stadium-shape";

describe("stadium ground", () => {
  it("is flat on the field, highest on the top walkway and flat again past the bank", () => {
    expect(stadiumGroundHeight([0, 0])).toBe(0);
    expect(stadiumGroundHeight([0, standsBackRadius - 1])).toBe(standsTopHeight);
    expect(stadiumGroundHeight([0, standsBackRadius + stands.embankmentDepth + 5])).toBe(0);
  });

  it("climbs one step per row", () => {
    const firstRow = stadiumGroundHeight([0, stands.frontRadius + 0.1]);
    const secondRow = stadiumGroundHeight([0, stands.frontRadius + stands.rowDepth + 0.1]);
    expect(secondRow - firstRow).toBeCloseTo(stands.rowRise);
  });
});

describe("walk stops", () => {
  const gateToSeat: [number, number][] = [
    [0, 120],
    [0, 10],
  ];

  it("keeps the eye above the bowl at every stop", () => {
    for (const stop of walkStops(gateToSeat)) {
      const [x, y, z] = stop.position;
      expect(y).toBeGreaterThanOrEqual(stadiumGroundHeight([x, z]) + 1.7);
    }
  });

  it("glides from stop to stop above the bank and the stands", () => {
    const stops = walkStops(gateToSeat);
    stops.slice(1).forEach((stop, index) => {
      const [fromX, fromY, fromZ] = stops[index].position;
      const [toX, toY, toZ] = stop.position;
      for (let t = 0; t <= 1; t += 0.05) {
        const ground = stadiumGroundHeight([fromX + (toX - fromX) * t, fromZ + (toZ - fromZ) * t]);
        expect(fromY + (toY - fromY) * t).toBeGreaterThan(ground + 1.2);
      }
    });
  });

  it("ends at eye height at your seat on the field", () => {
    expect(walkStops(gateToSeat).at(-1)?.position[1]).toBeCloseTo(1.7);
  });
});
