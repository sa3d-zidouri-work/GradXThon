// The walk of the gowned figures: a planted shoe stays put on the ground while the body
// moves over it, so feet never slide at any playback speed; standing and seated figures
// keep their feet still. The gowned figure used everywhere. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { figureMotion, footStep } from "@/three/figures/figure-look";

describe("footStep", () => {
  it("keeps a planted shoe still on the ground while the body walks over it", () => {
    const { stepLength } = figureMotion;
    for (const side of [1, -1] as const) {
      const start = side === 1 ? 0.05 : stepLength + 0.05;
      const ground = start + footStep(start, side, "walking").forward;
      for (let walked = start; walked < start + stepLength * 0.9; walked += 0.05) {
        const step = footStep(walked, side, "walking");
        expect(step.lift).toBe(0);
        expect(walked + step.forward).toBeCloseTo(ground, 6);
      }
    }
  });

  it("alternates the feet: one is planted while the other swings", () => {
    for (let walked = 0.01; walked < 3; walked += 0.13) {
      const lifted = [footStep(walked, 1, "walking"), footStep(walked, -1, "walking")].filter(
        (step) => step.lift > 0,
      );
      expect(lifted.length).toBeLessThanOrEqual(1);
    }
  });

  it("keeps the feet together when standing and in front of the chair when seated", () => {
    expect(footStep(1.23, 1, "standing")).toEqual({ forward: 0, lift: 0 });
    expect(footStep(1.23, -1, "seated").lift).toBe(0);
  });
});
