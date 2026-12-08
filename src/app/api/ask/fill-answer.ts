// Fills the placeholders in an FAQ answer with the graduate's own facts. "{gate}" becomes the
// fact; "{seat|in your college's area}" uses the text after "|" when the fact is unknown.
// Feature 31 (personal answers). Owner: stream 9 (helper, live mode and prayer).

const placeholderPattern = /\{([\w.]+)(?:\|([^}]*))?\}/g;

export type FactReader = (key: string) => string | null;

export function fillAnswer(template: string, readFact: FactReader): string {
  return template
    .replace(placeholderPattern, (_match, key: string, fallback?: string) => {
      return readFact(key) ?? fallback ?? "";
    })
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Every placeholder an answer uses, e.g. ["seat", "details.location"]. */
export function placeholdersIn(template: string): { key: string; hasFallback: boolean }[] {
  return [...template.matchAll(placeholderPattern)].map((match) => ({
    key: match[1],
    hasFallback: match[2] !== undefined,
  }));
}
