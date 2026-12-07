// Tests that text on bus line colors always reaches WCAG AA contrast (4.5:1).
// Owner: stream 3 (app shell).
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { contrastRatio, readableTextColor } from "@/components/shell/readable-text-color";

describe("readableTextColor", () => {
  it("keeps white on dark colors and near-black on light ones", () => {
    expect(readableTextColor("#2c5e65")).toBe("#ffffff");
    expect(readableTextColor("#f5c542")).toBe("#0b1020");
  });

  it("measures contrast like WCAG", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1);
  });

  it("gives every bus line color readable text", () => {
    for (const { color } of getJourneyData().busLines.lines) {
      expect(contrastRatio(color, readableTextColor(color))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
