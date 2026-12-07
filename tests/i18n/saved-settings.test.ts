// Saved state from before the language and look settings still opens: version 1 keeps its
// profile and progress and starts in Arabic, following the phone's light or dark setting.
// Requirement: ask once and remember; Arabic and English, light and dark. Owner: integration.
import { describe, expect, it } from "vitest";
import { migrateSavedState } from "@/state/journey-store";
import { resolveTheme } from "@/theme/theme";

describe("migrateSavedState", () => {
  const version1 = {
    profile: { gender: "female", degree: "bachelor", collegeCode: "CCM", name: "رهف" },
    simulatedNow: null,
    completedIds: ["graduation-status"],
    easyRead: true,
    tierOverride: null,
  };

  it("keeps the profile and progress from version 1 and adds Arabic and the system look", () => {
    expect(migrateSavedState(version1, 1)).toEqual({ ...version1, language: "ar", theme: null });
  });

  it("leaves current state as it is", () => {
    const current = { ...version1, language: "en", theme: "dark" };
    expect(migrateSavedState(current, 2)).toEqual(current);
  });
});

describe("resolveTheme", () => {
  it("follows the phone until the person picks a look", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });
});
