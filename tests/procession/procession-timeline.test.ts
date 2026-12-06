// Each graduate sits, walks to the route, crosses the stage at the engine's time, walks
// back and sits again, and the moving line keeps an even spacing. Feature 10. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { createFigurePose } from "@/three/figures/figure-pose";
import { createProcessionTimeline, type Walker } from "@/three/procession/procession-timeline";
import { createRoutePath } from "@/three/procession/route-path";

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
  groundHeight: (x) => (x < -5 ? 1.5 : 0),
});
const walker: Walker = { position: 0, seat: [10, 6] };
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

  it("climbs onto the stage deck", () => {
    expect(poseAt(walker, 100_000).y).toBe(1.5);
  });

  it("sits facing the stage before leaving and after coming back", () => {
    const before = poseAt(walker, timeline.leavesSeatAt(walker) - 1);
    expect(before).toMatchObject({ x: 10, z: 6, seated: true, walked: 0 });
    expect(before.heading).toBeCloseTo(Math.atan2(-20 - 10, 0 - 6));
    const after = poseAt(walker, timeline.backInSeatAt(walker) + 1);
    expect(after).toMatchObject({ x: 10, z: 6, seated: true });
  });

  it("leaves the seat to reach the stage on time and returns after the whole route", () => {
    // 6 m from seat to route start, then 16 m to the stage, at 1 m/s.
    expect(timeline.leavesSeatAt(walker)).toBe(100_000 - 22_000);
    // 4 m to the route end, then about 17.1 m back to the seat.
    expect(timeline.backInSeatAt(walker)).toBeCloseTo(100_000 + 4_000 + Math.hypot(20, 6) * 1000);
  });

  it("keeps the moving line evenly spaced at speed times pace", () => {
    const next: Walker = { position: 1, seat: [10, 6] };
    const time = 99_000;
    const gap = timeline.routeDistanceAt(walker, time) - timeline.routeDistanceAt(next, time);
    expect(gap).toBeCloseTo(2);
  });
});
