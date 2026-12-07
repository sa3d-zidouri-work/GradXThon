// The words on the story card: how long until the ceremony, in correct Arabic counting (or
// plain English). Plain TypeScript, tested. Feature 26 (story card). Owner: stream 4
// (moments, sharing and offline).
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

/** Arabic counts days differently for 1, 2, 3 to 10 and 11 and more. */
export function daysLeftPhrase(days: number, language: Language = defaultLanguage): string {
  if (days === 0) return translate(language, "share.storyTonight");
  if (days === 1) return translate(language, "share.storyOneDay");
  if (days === 2) return translate(language, "share.storyTwoDays");
  if (days <= 10) return translate(language, "share.storyFewDays", { days });
  return translate(language, "share.storyManyDays", { days });
}

export function storyHeadline(
  daysLeft: number,
  isOver: boolean,
  language: Language = defaultLanguage,
): string {
  return isOver ? translate(language, "share.storyGraduated") : daysLeftPhrase(daysLeft, language);
}
