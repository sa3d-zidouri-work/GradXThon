// The story card counts the days left in correct Arabic. Feature 26 (story card).
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { daysLeftPhrase, storyHeadline } from "@/components/share/story-text";

describe("story card words", () => {
  it.each([
    [0, "حفل تخرجي الليلة"],
    [1, "باقي يوم واحد على حفل تخرجي"],
    [2, "باقي يومان على حفل تخرجي"],
    [3, "باقي 3 أيام على حفل تخرجي"],
    [10, "باقي 10 أيام على حفل تخرجي"],
    [11, "باقي 11 يومًا على حفل تخرجي"],
    [130, "باقي 130 يومًا على حفل تخرجي"],
  ])("%i days left", (days, phrase) => {
    expect(daysLeftPhrase(days)).toBe(phrase);
  });

  it("celebrates once the ceremony has started", () => {
    expect(storyHeadline(0, true)).toBe("تخرّجت!");
  });
});
