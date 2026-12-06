// The exit crowd simulation: everybody boards a bus after reaching the stop, nobody boards
// before, and leaving in college waves cuts the longest wait compared with leaving all at
// once. Feature 23. Owner: stream 7 (campus, buses and exit).
import { describe, expect, it } from "vitest";
import { buildExitSimulation } from "@/three/campus/exit-simulation";
import { queueSpot, walkerState } from "@/three/campus/walker-position";
import { dataWithKnownPlans } from "../exit/fixtures";

const data = dataWithKnownPlans();
const waves = buildExitSimulation(data, "waves", 10);
const allAtOnce = buildExitSimulation(data, "all-at-once", 10);

describe("exit simulation", () => {
  it("builds both ways of leaving when exit plans exist", () => {
    expect(waves?.walkers.length).toBeGreaterThan(0);
    expect(allAtOnce?.walkers.length).toBe(waves?.walkers.length);
  });

  it("is empty when no exit plan is traced yet", () => {
    const untraced = { ...data, campus: { ...data.campus, exitPlans: [] } };
    expect(buildExitSimulation(untraced, "waves", 10)).toBeNull();
  });

  it("represents about every visitor once", () => {
    const people = (waves?.walkers.length ?? 0) * 10;
    expect(Math.abs(people - data.crowd.visitors)).toBeLessThan(data.crowd.visitors * 0.02);
  });

  it("boards nobody before they reach the stop", () => {
    for (const walker of [...(waves?.walkers ?? []), ...(allAtOnce?.walkers ?? [])]) {
      expect(walker.boardAt).toBeGreaterThanOrEqual(walker.reachStopAt);
      expect(walker.reachStopAt).toBeGreaterThan(walker.leaveAt);
    }
  });

  it("waits less in waves than all at once", () => {
    expect(waves?.longestWaitMinutes).toBeLessThan(allAtOnce?.longestWaitMinutes ?? 0);
  });

  it("follows a walker from inside the stadium to the bus", () => {
    const walker = waves!.walkers[0];
    expect(walkerState(walker, walker.leaveAt - 1)).toBe("inside");
    expect(walkerState(walker, walker.leaveAt + 1)).toBe("walking");
    expect(walkerState(walker, walker.boardAt + 1)).toBe("gone");
  });

  it("spreads a queue around its stop", () => {
    const spots = [0, 1, 2, 50].map((place) => queueSpot([0, 0], place));
    expect(new Set(spots.map((spot) => spot.join())).size).toBe(4);
  });
});
