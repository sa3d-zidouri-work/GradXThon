// The lot fill color matches what three.js Color.lerp gave before it stopped importing
// three.js: same green, gold and red, blended in linear light. Feature 21. Owner: stream 7.
import { Color } from "three";
import { describe, expect, it } from "vitest";
import { fillColor } from "@/components/exit/fill-color";

function threeFillColor(share: number): string {
  const empty = new Color("#3fae6a");
  const half = new Color("#f5c542");
  const full = new Color("#d9534f");
  const color =
    share < 0.5 ? empty.clone().lerp(half, share * 2) : half.clone().lerp(full, (share - 0.5) * 2);
  return `#${color.getHexString()}`;
}

describe("fillColor", () => {
  it("gives the same color as three.js at every fill level", () => {
    for (let step = 0; step <= 1000; step++) {
      const share = step / 1000;
      expect(fillColor(share)).toBe(threeFillColor(share));
    }
  });

  it("is grey when the fill is unknown", () => {
    expect(fillColor(null)).toBe("#6b7385");
    expect(fillColor(undefined)).toBe("#6b7385");
  });
});
