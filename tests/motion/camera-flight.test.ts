// The camera flight path: it starts and ends exactly on the two views, swings the short way
// round, and on long trips pulls back and looks down at mid-flight. Owner: motion thread.
import { describe, expect, it } from "vitest";
import { flightFrame, planFlight, shortTurn, type LookAt } from "@/three/world/camera-flight";

const overview: LookAt = { position: [0, 180, 220], target: [0, 0, 0], fov: 40 };
const seat: LookAt = { position: [60, 12, -70], target: [0, 2, 0], fov: 55 };

const closeTo = (actual: number[], expected: number[]) =>
  actual.forEach((value, axis) => expect(value).toBeCloseTo(expected[axis], 4));

describe("camera flight", () => {
  it("starts on the first view and lands exactly on the second", () => {
    const plan = planFlight(overview, seat);
    closeTo(flightFrame(plan, 0).position, overview.position);
    closeTo(flightFrame(plan, 1).position, seat.position);
    closeTo(flightFrame(plan, 1).target, seat.target);
    expect(flightFrame(plan, 1).fov).toBeCloseTo(seat.fov);
  });

  it("turns the short way round", () => {
    expect(shortTurn(3, -3)).toBeCloseTo(2 * Math.PI - 6);
    expect(shortTurn(-3, 3)).toBeCloseTo(6 - 2 * Math.PI);
    expect(shortTurn(0.5, 1)).toBeCloseTo(0.5);
  });

  it("pulls back at mid-flight on a long trip, more than a straight zoom would", () => {
    const plan = planFlight(overview, seat);
    const middle = flightFrame(plan, 0.5);
    const radius = Math.hypot(...middle.position.map((value, axis) => value - middle.target[axis]));
    const straightRadius = Math.sqrt(Math.hypot(0, 180, 220) * Math.hypot(60, 10, -70));
    expect(radius).toBeGreaterThan(straightRadius);
  });

  it("hardly bends a short hop and keeps it quick", () => {
    const nearby: LookAt = { ...overview, target: [2, 0, 0], position: [2, 180, 220] };
    const plan = planFlight(overview, nearby);
    expect(plan.pullBack).toBeLessThan(0.01);
    expect(plan.duration).toBeLessThan(1.2);
  });
});
