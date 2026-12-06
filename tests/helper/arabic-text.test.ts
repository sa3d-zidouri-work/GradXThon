// The helper reads Arabic the way people type it: any hamza, ta marbuta or Arabic digits.
import { describe, expect, it } from "vitest";
import { keywordStem, normalizeArabic, wordForms } from "@/app/api/ask/arabic-text";

describe("normalizeArabic", () => {
  it("writes each letter one way and drops vowels and punctuation", () => {
    expect(normalizeArabic("أين البوابةُ؟")).toBe("اين البوابه");
    expect(normalizeArabic("إلى مستشفى")).toBe("الي مستشفي");
  });

  it("turns Arabic digits into 0-9", () => {
    expect(normalizeArabic("مبنى ٥٤")).toBe("مبني 54");
  });
});

describe("wordForms", () => {
  it("also gives the word without its front particles", () => {
    expect(wordForms("والبوابه")).toContain("بوابه");
    expect(wordForms("بالسياره")).toContain("سياره");
  });
});

describe("keywordStem", () => {
  it("drops a final ta marbuta so suffixed words still match", () => {
    expect(keywordStem("بوابه")).toBe("بواب");
    expect(keywordStem("زي")).toBe("زي");
  });
});
