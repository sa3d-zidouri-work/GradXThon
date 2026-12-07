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
  return [...(latin.match(/\d+(?:[.:]\d+)*/g) ?? []), ...(latin.match(/\{[^}]+\}/g) ?? [])].sort();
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
    const fields = Object.entries(value);
    return Object.fromEntries(
      fields.map(([key, item]) => [key, factsOf(item, (reference as never)[key])]),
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
    const arabicTexts = new Map(textsOf(arabic));
    for (const [path, text] of textsOf(english)) {
      const original = arabicTexts.get(path);
      if (original === undefined || original === text) continue;
      expect(arabicLetters.test(original), `${path} rewords a non-Arabic value`).toBe(true);
      expect(factsIn(text), path).toEqual(factsIn(original));
    }
  });

  it("cover every data file", () => {
    expect(Object.keys(englishOverlays)).toHaveLength(13);
  });
});
