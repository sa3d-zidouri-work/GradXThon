// The arrival queue: pieces that come into view together arrive in turn, a later piece does
// not wait, and no piece waits past the ceiling. Owner: motion thread.
import { describe, expect, it } from "vitest";
import { createArrivalQueue } from "@/components/motion/arrival-queue";

describe("arrival queue", () => {
  it("lines up pieces that arrive at the same moment, one step apart", () => {
    const waitFor = createArrivalQueue(0.12, 0.6);
    expect([waitFor(10), waitFor(10), waitFor(10)].map((wait) => +wait.toFixed(3))).toEqual([
      0, 0.12, 0.24,
    ]);
  });

  it("lets a piece that scrolls in after the line has cleared start at once", () => {
    const waitFor = createArrivalQueue(0.12, 0.6);
    waitFor(10);
    waitFor(10);
    expect(waitFor(11)).toBe(0);
  });

  it("never holds a piece back longer than the ceiling", () => {
    const waitFor = createArrivalQueue(0.12, 0.6);
    const waits = Array.from({ length: 12 }, () => waitFor(5));
    expect(Math.max(...waits)).toBeCloseTo(0.6);
  });
});
