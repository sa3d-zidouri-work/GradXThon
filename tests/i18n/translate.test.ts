// Screen texts in two languages: lookups, the Arabic fallback, placeholders, and that every
// area's English has the same keys and the same {placeholders} as its Arabic.
// Requirement: the whole site in Arabic and English. Owner: integration.
import { describe, expect, it } from "vitest";
import { defineMessages } from "@/i18n/define-messages";
import { catalog } from "@/i18n/messages";
import { fillPlaceholders, pickText, translate } from "@/i18n/translate";

const placeholdersOf = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("translate", () => {
  it("gives the text in the chosen language with its values filled in", () => {
    expect(translate("ar", "shell.greeting", { name: "رهف" })).toBe("أهلًا رهف");
    expect(translate("en", "shell.greeting", { name: "Rahaf" })).toBe("Welcome, Rahaf");
    expect(translate("en", "shell.universityAndClass", { batch: 57 })).toContain("Class 57");
  });

  it("falls back to Arabic when the English text is empty, then to the key", () => {
    const texts = { ar: { done: "تم", only: "عربي" }, en: { done: "Done", only: "" } };
    expect(pickText(texts, "en", "done")).toBe("Done");
    expect(pickText(texts, "en", "only")).toBe("عربي");
    expect(pickText(texts, "en", "missing")).toBeUndefined();
  });

  it("leaves data placeholders and values it was not given untouched", () => {
    const text = "{seat|fallback} · {details.KEY} · {gate} · {count}";
    expect(fillPlaceholders(text, { count: 2 })).toBe(
      "{seat|fallback} · {details.KEY} · {gate} · 2",
    );
  });

  it("refuses English that is missing an Arabic key, at type-check time", () => {
    // @ts-expect-error: en lacks "title"
    const broken = defineMessages({ ar: { title: "عنوان" }, en: {} });
    expect(broken.ar.title).toBe("عنوان");
  });
});

describe("every area's texts", () => {
  for (const [area, texts] of Object.entries(catalog)) {
    const ar = texts.ar as Record<string, string>;
    const en = texts.en as Record<string, string>;

    it(`${area}: English has exactly the Arabic keys and the same placeholders`, () => {
      expect(Object.keys(en).sort()).toEqual(Object.keys(ar).sort());
      for (const key of Object.keys(ar)) {
        expect(placeholdersOf(en[key]), `${area}.${key}`).toEqual(placeholdersOf(ar[key]));
      }
    });
  }
});
