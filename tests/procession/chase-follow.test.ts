// The ride's camera springs settle on their goal without overshooting, at any frame length,
// and turn the short way round. Feature 15. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { createSpring, dampAngle, dampSpring } from "@/three/procession/chase-follow";

const run = (frames: number, delta: number, step: (delta: number) => number) => {
  const values: number[] = [];
  for (let frame = 0; frame < frames; frame++) values.push(step(delta));
  return values;
};

describe("chase follow springs", () => {
  it("glides to the goal without passing it", () => {
    const spring = createSpring(0);
    const values = run(120, 1 / 60, (delta) => dampSpring(spring, 10, 0.3, delta));
    expect(values.every((value) => value <= 10)).toBe(true);
    expect(values.at(-1)).toBeCloseTo(10, 2);
    expect(values[3]).toBeLessThan(values[10]);
  });

  it("lands in the same place at 30 and 120 frames a second", () => {
    const slow = createSpring(0);
    const fast = createSpring(0);
    run(30, 1 / 30, (delta) => dampSpring(slow, 5, 0.5, delta));
    run(120, 1 / 120, (delta) => dampSpring(fast, 5, 0.5, delta));
    expect(slow.value).toBeCloseTo(fast.value, 1);
  });

  it("turns the short way round past the back", () => {
    const heading = createSpring(Math.PI - 0.1);
    dampAngle(heading, -Math.PI + 0.1, 0.3, 1 / 60);
    expect(heading.value).toBeGreaterThan(Math.PI - 0.1);
  });
});
