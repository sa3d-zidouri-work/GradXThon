// Ride the march: each view watches you from where it says, the stands camera sits in the
// family stands ahead of you with a zoom that frames you, and "auto" follows you from behind
// and cuts to the stands just after your stage crossing. Feature 15. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { createFigurePose } from "@/three/figures/figure-pose";
import { directedView, rideShot, standsSeatAhead, zoomFor } from "@/three/procession/ride-views";
import { halfStraight, stands, standsBackRadius } from "@/three/stadium/stadium-shape";

/** A walker on the north straight's track, heading east (+x). */
const walker = () => Object.assign(createFigurePose(), { x: 0, z: -43, heading: Math.PI / 2 });

/** Distance from the stands' curve center line, as the oval measures it. */
const ovalRadius = ([x, , z]: number[]) => Math.hypot(x - Math.max(-halfStraight, Math.min(halfStraight, x)), z);

describe("ride views", () => {
  it("follows you from behind, cutting to the stands just after the stage", () => {
    expect(directedView(200_000)).toBe("behind");
    expect(directedView(5_000)).toBe("behind");
    expect(directedView(-3_000)).toBe("behind");
    expect(directedView(-15_000)).toBe("stands");
    expect(directedView(-60_000)).toBe("behind");
  });

  it("watches over your right shoulder, low and close, like a third-person game", () => {
    const pose = walker();
    const shot = rideShot("behind", pose, false, [0, 0, 0]);
    // Heading east (+x), your right is south (+z).
    expect(shot.position[2]).toBeGreaterThan(pose.z);
    expect(pose.x - shot.position[0]).toBeLessThan(4);
    expect(shot.position[1]).toBeGreaterThan(1.8);
    expect(shot.position[1]).toBeLessThan(3);
  });

  it("puts the stands camera in a family seat ahead of you", () => {
    const pose = walker();
    const seat = standsSeatAhead(pose);
    expect(ovalRadius(seat)).toBeGreaterThan(stands.frontRadius);
    expect(ovalRadius(seat)).toBeLessThan(standsBackRadius);
    expect(seat[0]).toBeGreaterThan(pose.x);
    expect(seat[1]).toBeGreaterThan(stands.frontWallHeight);
  });

  it("zooms in on you from far away and out when you come close", () => {
    expect(zoomFor(60)).toBeLessThan(zoomFor(20));
    expect(zoomFor(1)).toBe(50);
  });

  it("keeps you in front of the camera in the close views and far below the drone", () => {
    const pose = walker();
    for (const view of ["eyes", "behind", "above"] as const) {
      const shot = rideShot(view, pose, false, [0, 0, 0]);
      expect(shot.position[0]).toBeLessThan(pose.x);
      expect(shot.target[0]).toBeGreaterThan(pose.x);
    }
    expect(rideShot("above", pose, false, [0, 0, 0]).position[1]).toBeGreaterThan(15);
    expect(rideShot("above", pose, true, [0, 0, 0]).position[1]).toBeGreaterThan(
      rideShot("above", pose, false, [0, 0, 0]).position[1],
    );
  });
});
