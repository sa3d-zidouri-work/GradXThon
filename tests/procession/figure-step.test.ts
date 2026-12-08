// The walk of the gowned figures: a planted shoe stays put on the ground while the body
// moves over it, so feet never slide at any playback speed; seated figures rest their feet
// in front of the chair. The gowned figure used everywhere. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { figureMotion, footStep } from "@/three/figures/figure-look";

describe("footStep", () => {
  it("keeps a planted shoe still on the ground while the body walks over it", () => {
    const { stepLength } = figureMotion;
    for (const side of [1, -1] as const) {
      const start = side === 1 ? 0.05 : stepLength + 0.05;
      const ground = start + footStep(start, side, false).forward;
      for (let walked = start; walked < start + stepLength * 0.9; walked += 0.05) {
        const step = footStep(walked, side, false);
        expect(step.lift).toBe(0);
        expect(walked + step.forward).toBeCloseTo(ground, 6);
      }
    }
  });

  it("alternates the feet: one is planted while the other swings", () => {
    for (let walked = 0.01; walked < 3; walked += 0.13) {
      const lifted = [footStep(walked, 1, false), footStep(walked, -1, false)].filter(
        (step) => step.lift > 0,
      );
      expect(lifted.length).toBeLessThanOrEqual(1);
    }
  });

  it("rests the feet on the floor in front of the chair when seated", () => {
    expect(footStep(1.23, 1, true)).toEqual({ forward: 0.3, lift: 0 });
    expect(footStep(1.23, -1, true)).toEqual({ forward: 0.3, lift: 0 });
  });
});
