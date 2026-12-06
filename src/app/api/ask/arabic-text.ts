// Arabic text helpers for the helper's keyword match: one spelling for letters people write
// in several ways, and the word forms to compare once "و", "بال" and similar are taken off.
// Feature 31. Owner: stream 9 (helper, live mode and prayer).

const letterVariants: [RegExp, string][] = [
  [/[ً-ٰٟـ]/g, ""], // short vowels, shadda and tatweel
  [/[أإآٱ]/g, "ا"],
  [/ى/g, "ي"],
  [/ئ/g, "ي"],
  [/ؤ/g, "و"],
  [/ة/g, "ه"],
  [/گ/g, "ك"],
  [/ڤ/g, "ف"],
  [/چ/g, "ج"],
  [/پ/g, "ب"],
];

/** Letters joined to the front of a word: "و" and, "ب" with, "ال" the, and their mixes. */
const frontParticles = ["وبال", "وال", "بال", "فال", "كال", "لل", "ال", "و", "ف", "ب", "ل", "ك"];

/** Lower case, one spelling per letter, Arabic digits as 0-9, no punctuation. */
export function normalizeArabic(text: string): string {
  let normalized = text.toLowerCase();
  for (const [pattern, replacement] of letterVariants) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** The word as written, plus the word with each possible front particle removed. */
export function wordForms(word: string): string[] {
  const forms = [word];
  for (const particle of frontParticles) {
    if (word.startsWith(particle) && word.length - particle.length >= 2) {
      forms.push(word.slice(particle.length));
    }
  }
  return forms;
}

/**
 * The part of a keyword to look for at the start of a word. A final "ه" (from "ة") is
 * dropped so "بوابة" also finds "بوابتي" and "بواباتها".
 */
export function keywordStem(normalizedKeyword: string): string {
  return normalizedKeyword.length >= 4 && normalizedKeyword.endsWith("ه")
    ? normalizedKeyword.slice(0, -1)
    : normalizedKeyword;
}
