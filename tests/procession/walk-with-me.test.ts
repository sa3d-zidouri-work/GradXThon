// The walk-with-me ride: you walk in from your arrival gate while the night waits, sit a
// moment in your chair, then the night moves on to just before you stand up; moving through
// the night or ending the ride stops the walk in. Feature 15. Owner: stream 6.
import { beforeEach, describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";
import { createFigurePose } from "@/three/figures/figure-pose";
import {
  moveOnAfterWalkIn,
  startWalkWithMe,
  stopWalkWithMe,
  yourWalker,
} from "@/three/procession/procession-actions";
import { useProcessionClock } from "@/three/procession/procession-clock";
import { processionLook } from "@/three/procession/procession-look";
import { buildProcessionPlan } from "@/three/procession/procession-plan";
import { poseYou } from "@/three/procession/your-pose";

const data = getJourneyData();
const graduate = data.graduates[0];
const plan = buildProcessionPlan(data, profileFromGraduate(graduate), graduate);
const walker = yourWalker(plan)!;
const walkInSeconds = plan.walkIn!.length / plan.marchSpeed;
const pose = createFigurePose();
const clock = () => useProcessionClock.getState();

describe("walk with me", () => {
  beforeEach(() => {
    clock().setUp(plan, plan.window, { time: plan.window.from, speed: 1, playing: false });
    startWalkWithMe(plan);
  });

  it("walks you in from the gate while everyone else waits seated", () => {
    expect(clock()).toMatchObject({ riding: true, playing: true, walkInSeconds: 0 });
    clock().advance(1);
    expect(clock().time).toBe(plan.window.from);
    poseYou(plan, walker, pose);
    expect(pose.seated).toBe(false);
    expect(Math.hypot(pose.x - plan.walkIn!.start[0], pose.z - plan.walkIn!.start[1])).toBeLessThan(
      plan.marchSpeed * processionLook.rideSpeed + 0.01,
    );
  });

  it("sits you in your chair, then moves the night on to just before you stand up", () => {
    clock().setWalkInSeconds(walkInSeconds + 1);
    poseYou(plan, walker, pose);
    expect(pose).toMatchObject({ seated: true, x: walker.seat[0], z: walker.seat[1] });
    moveOnAfterWalkIn(plan);
    expect(clock().walkInSeconds).not.toBeNull();
    clock().setWalkInSeconds(walkInSeconds + processionLook.rideSeatedSeconds + 0.1);
    moveOnAfterWalkIn(plan);
    expect(clock().walkInSeconds).toBeNull();
    expect(clock().time).toBe(
      plan.timeline.leavesSeatAt(walker) - processionLook.rideStandUpLeadSeconds * 1000,
    );
  });

  it("stops walking in when you scrub through the night or end the ride", () => {
    clock().seek(plan.window.from + 60_000);
    expect(clock().walkInSeconds).toBeNull();
    startWalkWithMe(plan);
    stopWalkWithMe();
    expect(clock()).toMatchObject({ riding: false, walkInSeconds: null });
  });
});
