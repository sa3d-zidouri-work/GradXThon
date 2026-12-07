// The head script that applies the saved look before the first paint: light unless the person
// picked dark, and it always writes data-theme, even when the saved state is missing or broken.
// Requirement: light mode by default with a dark mode switch. Owner: integration.
import { describe, expect, it } from "vitest";
import { journeyStorageKey, themeScript } from "@/lib/theme";

/** Runs the script against a stand-in page and returns the data-theme it set. */
function themeAfterScript(saved: string | null): string | undefined {
  const attributes: Record<string, string> = {};
  const document = {
    documentElement: { setAttribute: (name: string, value: string) => (attributes[name] = value) },
  };
  const localStorage = { getItem: (key: string) => (key === journeyStorageKey ? saved : null) };
  new Function("document", "localStorage", themeScript)(document, localStorage);
  return attributes["data-theme"];
}

const savedWith = (state: object) => JSON.stringify({ state, version: 1 });

describe("theme head script", () => {
  it("shows light on a first visit", () => {
    expect(themeAfterScript(null)).toBe("light");
  });

  it("keeps the look the person picked", () => {
    expect(themeAfterScript(savedWith({ theme: "dark" }))).toBe("dark");
    expect(themeAfterScript(savedWith({ theme: "light" }))).toBe("light");
  });

  it("falls back to light for saves without a theme, unknown values or broken data", () => {
    expect(themeAfterScript(savedWith({ easyRead: true }))).toBe("light");
    expect(themeAfterScript(savedWith({ theme: "sepia" }))).toBe("light");
    expect(themeAfterScript("{not json")).toBe("light");
  });
});
