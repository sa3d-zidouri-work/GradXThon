// Each graduate sits, walks to the route, passes the stage at the engine's time and leaves
// by the exit gate at the route's end, and the moving line keeps an even spacing.
// Feature 10. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { createFigurePose } from "@/three/figures/figure-pose";
import { createProcessionTimeline, type Walker } from "@/three/procession/procession-timeline";
import { createRoutePath, createWalkPath } from "@/three/procession/route-path";

const route = createRoutePath(
  [
    [10, 0],
    [-10, 0],
  ],
  [-6, 0],
);
const paceMs = 2_000;
const timeline = createProcessionTimeline({
  route,
  crossingAt: (position) => 100_000 + position * paceMs,
  speed: 1,
  facing: [-20, 0],
});
/** Leaves by the route's end, 4 m after the stage. */
const byRouteEnd = {
  routeMeters: 4,
  leavePoint: [-10, 0] as [number, number],
  exitPosition: [-10, 0] as [number, number],
  offRouteMeters: 0,
};
/** Seated 6 m from the route start, walking straight to it. */
const wayToLine = createWalkPath([
  [10, 6],
  [10, 0],
]);
const walker: Walker = { position: 0, seat: [10, 6], wayToLine, exit: byRouteEnd };
const pose = createFigurePose();
const poseAt = (who: Walker, time: number) => {
  timeline.poseAt(who, time, pose);
  return { ...pose };
};

describe("procession timeline", () => {
  it("crosses the stage at the engine's time", () => {
    const atCrossing = poseAt(walker, 100_000);
    expect(atCrossing.x).toBeCloseTo(-6);
    expect(atCrossing.z).toBeCloseTo(0);
    expect(atCrossing.seated).toBe(false);
  });

  it("walks past the stage on the ground without stopping", () => {
    const [before, at, after] = [99_000, 100_000, 101_000].map((time) => poseAt(walker, time));
    expect(at.y).toBe(0);
    expect(at.walked - before.walked).toBeCloseTo(1);
    expect(after.walked - at.walked).toBeCloseTo(1);
  });

  it("sits facing the stage before leaving and is gone after the exit gate", () => {
    const before = poseAt(walker, timeline.leavesSeatAt(walker) - 1);
    expect(before).toMatchObject({ x: 10, z: 6, seated: true, walked: 0, visible: true });
    expect(before.heading).toBeCloseTo(Math.atan2(-20 - 10, 0 - 6));
    const atGate = poseAt(walker, timeline.throughExitGateAt(walker) - 1);
    expect(atGate).toMatchObject({ seated: false, visible: true });
    const after = poseAt(walker, timeline.throughExitGateAt(walker) + 1);
    expect(after).toMatchObject({ seated: false, visible: false });
  });

  it("leaves the seat to reach the stage on time and the exit gate at the route's end", () => {
    // 6 m from seat to route start, then 16 m to the stage, at 1 m/s.
    expect(timeline.leavesSeatAt(walker)).toBe(100_000 - 22_000);
    // 4 m from the stage to the route end, the exit gate.
    expect(timeline.throughExitGateAt(walker)).toBe(100_000 + 4_000);
  });

  it("keeps the moving line evenly spaced at speed times pace", () => {
    const next: Walker = { position: 1, seat: [10, 6], wayToLine, exit: byRouteEnd };
    const time = 99_000;
    const gap = timeline.routeDistanceAt(walker, time) - timeline.routeDistanceAt(next, time);
    expect(gap).toBeCloseTo(2);
  });

  it("leaves the route for its own exit gate and walks straight to it", () => {
    const sideExit = {
      routeMeters: 2,
      leavePoint: [-8, 0] as [number, number],
      exitPosition: [-8, 5] as [number, number],
      offRouteMeters: 5,
    };
    const leaver: Walker = { position: 0, seat: [10, 6], wayToLine, exit: sideExit };
    expect(timeline.throughExitGateAt(leaver)).toBe(100_000 + 7_000);
    const offRoute = poseAt(leaver, 100_000 + 4_500);
    expect(offRoute.x).toBeCloseTo(-8);
    expect(offRoute.z).toBeCloseTo(2.5);
    expect(poseAt(leaver, 100_000 + 7_001).visible).toBe(false);
  });
});
