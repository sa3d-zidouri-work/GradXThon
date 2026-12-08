// The shape of one area's screen texts: the Arabic wording, and the English wording with
// exactly the same keys (a missing or extra English key is a type error).
// Owner: integration.

export interface AreaMessages<Keys extends string> {
  ar: Record<Keys, string>;
  en: Record<Keys, string>;
}

/** Declares an area's texts. Write `{name}` where a value goes in, e.g. "أهلًا {name}". */
export function defineMessages<const Arabic extends Record<string, string>>(messages: {
  ar: Arabic;
  en: { [Key in keyof Arabic]: string };
}): AreaMessages<Extract<keyof Arabic, string>> {
  return messages;
}
