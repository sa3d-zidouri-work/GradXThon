// The English data overlays in data/en: they may only reword Arabic texts. Facts (times,
// numbers, ids, gates, colors, placeholders) always come from the Arabic files, and English
// data still passes every contract. Requirement: the whole site in Arabic and English.
// Owner: integration.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { englishOverlays } from "@/data/english-overlays";
import { overlayText } from "@/data/text-overlay";

const arabicLetters = /[؀-ۿ]/;
const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

/** Numbers and {placeholders} in a text, with Arabic-Indic digits read as Latin ones. */
function factsIn(text: string): string[] {
  const latin = text.replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)));
  // A placeholder is compared by its key only: the words after "|" are the fallback shown
  // when the graduate's own value is missing, and that text is translated like any other.
  const placeholders = (latin.match(/\{[^}|]+/g) ?? []).map((key) => `${key}}`);
  return [...(latin.match(/\d+(?:[.:]\d+)*/g) ?? []), ...placeholders].sort();
}

/** Every string leaf of a value with its path. */
function textsOf(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value))
    return value.flatMap((item, index) => textsOf(item, `${path}[${index}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => textsOf(item, `${path}.${key}`));
  }
  return [];
}

/** The value with every place that holds Arabic text in the reference blanked out: what is
 *  left are the facts the overlay must never change. */
function factsOf(value: unknown, reference: unknown): unknown {
  if (typeof reference === "string" && arabicLetters.test(reference)) return "<text>";
  if (Array.isArray(value) && Array.isArray(reference)) {
    return value.map((item, index) => factsOf(item, reference[index]));
  }
  if (value && typeof value === "object" && reference && typeof reference === "object") {
    // A key that is an Arabic label may be renamed by the overlay: pair it by position.
    const referenceFields = Object.entries(reference);
    return Object.fromEntries(
      Object.entries(value).map(([key, item], index) => {
        const [referenceKey, referenceItem] =
          key in reference ? [key, (reference as never)[key]] : (referenceFields[index] ?? [key]);
        const factKey = arabicLetters.test(referenceKey) ? `<label ${index}>` : key;
        return [factKey, factsOf(item, referenceItem)];
      }),
    );
  }
  return value;
}

describe("overlayText", () => {
  const source = {
    title: "المواقف",
    opens: "2027-04-15T10:00",
    capacity: 120,
    items: [
      { id: "a", name: "أ" },
      { id: "b", name: "ب" },
    ],
    steps: ["الأولى", "الثانية"],
  };

  it("rewords texts matched by id or position and keeps everything else", () => {
    const worded = overlayText(source, {
      title: "Parking",
      capacity: 999,
      items: [{ id: "b", name: "B" }],
      steps: ["First"],
    });
    expect(worded).toEqual({
      ...source,
      title: "Parking",
      items: [
        { id: "a", name: "أ" },
        { id: "b", name: "B" },
      ],
      steps: ["First", "الثانية"],
    });
  });

  it("renames Arabic label keys through $keys and keeps their order and values", () => {
    const gates = { "الضيوف العوائل": "البوابة (1)", "الضيوف الأفراد": "البوابة (2)" };
    const worded = overlayText(gates, {
      $keys: { "الضيوف العوائل": "Family guests" },
      "الضيوف العوائل": "Gate (1)",
    });
    expect(Object.entries(worded)).toEqual([
      ["Family guests", "Gate (1)"],
      ["الضيوف الأفراد", "البوابة (2)"],
    ]);
  });

  it("ignores empty texts and overlays that do not fit the shape", () => {
    expect(overlayText(source, { title: "  ", items: "nope" })).toEqual(source);
  });
});

describe("the English overlays in data/en", () => {
  const arabic = getJourneyData("ar");
  const english = getJourneyData("en");

  it("load and pass every data contract", () => {
    expect(english.stations).toHaveLength(arabic.stations.length);
  });

  it("change no fact, only Arabic wording", () => {
    expect(factsOf(english, arabic)).toEqual(factsOf(arabic, arabic));
  });

  it("keep every number and placeholder of the Arabic text they replace", () => {
    // Overlays keep the shape and key order, so texts pair up by position even where a
    // label key was renamed.
    const arabicTexts = textsOf(arabic);
    const englishTexts = textsOf(english);
    expect(englishTexts).toHaveLength(arabicTexts.length);
    englishTexts.forEach(([path, text], index) => {
      const original = arabicTexts[index][1];
      if (original === text) return;
      expect(arabicLetters.test(original), `${path} rewords a non-Arabic value`).toBe(true);
      expect(factsIn(text), path).toEqual(factsIn(original));
    });
  });

  it("cover every data file", () => {
    expect(Object.keys(englishOverlays)).toHaveLength(13);
  });
});
