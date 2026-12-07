import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { nearestOnRing, pathLength, ringFromRoute, routeToSeat } from "@/three/ceremony/seat-route";

const ring = { west: -46.8, east: 65.3, north: -41.3, south: 41.1 };

describe("ringFromRoute", () => {
  it("reads the students' ring from the procession route, without the stage detour", () => {
    expect(ringFromRoute(getJourneyData().procession.route)).toEqual(ring);
  });
});

describe("nearestOnRing", () => {
  it("steps onto the side closest to the point", () => {
    expect(nearestOnRing(ring, [109.8, 41.9]).point).toEqual([65.3, 41.1]);
    expect(nearestOnRing(ring, [0, -60]).point).toEqual([0, -41.3]);
  });
});

describe("routeToSeat", () => {
  it("goes gate, ring, round the short way, then down the aisle to the chair", () => {
    const route = routeToSeat(ring, [109.8, 41.9], [10, 30]);
    expect(route[0]).toEqual([109.8, 41.9]);
    expect(route.at(-1)).toEqual([10, 30]);
    expect(route).toContainEqual([10, 41.1]);
    // The south side is the short way: it never passes the north corners.
    expect(route).not.toContainEqual([65.3, -41.3]);
  });

  it("turns the corners it passes", () => {
    const route = routeToSeat(ring, [109.8, 41.9], [10, -35]);
    expect(route).toContainEqual([65.3, -41.3]);
    expect(pathLength(route)).toBeGreaterThan(100);
  });
});
