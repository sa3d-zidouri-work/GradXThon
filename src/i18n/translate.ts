// Looks up a screen text in the chosen language and fills in its values. An English text that
// is missing falls back to the Arabic one, and a {placeholder} with no value is left as it is
// (data placeholders such as {seat|fallback} pass through untouched). Plain TypeScript, so the
// engine and other non-React code can use it too.
// Requirement: the whole site in Arabic and English. Owner: integration.
import type { Language } from "./language";
import { catalog, type MessageKey } from "./messages";

export type MessageValues = Record<string, string | number>;

/** Puts each value into its {name} placeholder. */
export function fillPlaceholders(text: string, values?: MessageValues): string {
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

type AreaTexts = Record<Language, Record<string, string | undefined>>;

/** The text in the language, else the Arabic one; undefined when neither has it. */
export function pickText(texts: AreaTexts | undefined, language: Language, name: string) {
  return texts?.[language][name] || texts?.ar[name] || undefined;
}

/** A missing text shows its key, so the gap is easy to spot. */
export function translate(language: Language, key: MessageKey, values?: MessageValues): string {
  const dot = key.indexOf(".");
  const area = catalog[key.slice(0, dot) as keyof typeof catalog] as unknown as AreaTexts;
  return fillPlaceholders(pickText(area, language, key.slice(dot + 1)) ?? key, values);
}
