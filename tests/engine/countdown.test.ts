import { describe, expect, it } from "vitest";
import { getCountdown } from "@/engine";

describe("countdown", () => {
  it("splits the time left into days, hours, minutes and seconds", () => {
    const now = 0;
    const target = ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000;
    expect(getCountdown(target, now)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isOver: false,
    });
  });

  it("is over once the moment has passed", () => {
    expect(getCountdown(1000, 5000).isOver).toBe(true);
  });
});
