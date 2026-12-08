// The two languages of the site and how each one reads: Arabic (the default, right to left)
// and English (left to right). Requirement: the whole site in Arabic and English.
// Owner: integration.

export type Language = "ar" | "en";

export const defaultLanguage: Language = "ar";

export function directionOf(language: Language): "rtl" | "ltr" {
  return language === "ar" ? "rtl" : "ltr";
}

/** The locale for dates and numbers in each language. Arabic keeps the Western digits
 *  (0 to 9) the site has always shown; English shows 12-hour times ("8:00 pm"). */
export function localeOf(language: Language): string {
  return language === "ar" ? "ar-SA-u-nu-latn" : "en-GB-u-hc-h12";
}

export function isLanguage(value: unknown): value is Language {
  return value === "ar" || value === "en";
}
