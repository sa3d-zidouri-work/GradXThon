// The 2D map's walking route goes gate, procession start, along the field edge, then down
// the aisle to the seat, with only straight turns. Feature 9. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { gateToSeatRoute } from "@/components/stadium/map-geometry";

describe("gate-to-seat route", () => {
  it("passes the procession start and turns once into the seat's aisle", () => {
    const route = gateToSeatRoute([90, 10], [60, 40], [-5, 12]);
    expect(route).toEqual([
      [90, 10],
      [60, 40],
      [60, 12],
      [-5, 12],
    ]);
  });

  it("goes straight from the gate when there is no procession start", () => {
    expect(gateToSeatRoute([90, 10], undefined, [-5, 12])).toEqual([
      [90, 10],
      [-5, 12],
    ]);
  });
});
