// The stadium as a living model: every part floats at its own height when apart, taking apart
// starts from the top part and putting together from the ground, each part ends exactly in
// place after a small click, and a stadium that was never taken apart stays whole.
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { apartness, modelParts } from "@/components/moments/living-model/living-model";
import { getJourneyData } from "@/data";

const parts = Object.values(modelParts(getJourneyData().seating));

describe("living model", () => {
  it("gives every part its own name and height, the field staying on the ground", () => {
    expect(new Set(parts.map((part) => part.name)).size).toBe(parts.length);
    expect(new Set(parts.map((part) => part.order)).size).toBe(parts.length);
    expect(parts.find((part) => part.order === 0)?.lift).toBe(0);
    for (const part of parts) expect(part.nameAt.every(Number.isFinite)).toBe(true);
  });

  it("takes the top part off first and lands the ground parts first", () => {
    const [low, high] = [1, 7];
    expect(apartness(high, 0.2, true)).toBeGreaterThan(apartness(low, 0.2, true));
    expect(apartness(low, 1.2, false)).toBeLessThan(apartness(high, 1.2, false));
  });

  it("ends fully apart, and back in place after the click", () => {
    for (const part of parts) {
      expect(apartness(part.order, 5, true)).toBe(1);
      expect(apartness(part.order, 5, false)).toBe(0);
    }
    expect(apartness(3, Number.POSITIVE_INFINITY, false)).toBe(0);
  });
});
