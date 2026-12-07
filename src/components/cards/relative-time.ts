// "in 3 days", "2 hours ago": how far a moment is from now, in the chosen language, in the
// largest unit that reads naturally. Used for opening, closing and next-appointment times.
// Feature 4. Owner: stream 3 (app shell and cards).
import { dateLocale } from "@/components/shell/date-locale";
import { defaultLanguage, type Language } from "@/i18n/language";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const formats = new Map<Language, Intl.RelativeTimeFormat>();

function relativeFormat(language: Language): Intl.RelativeTimeFormat {
  let format = formats.get(language);
  if (!format) {
    format = new Intl.RelativeTimeFormat(dateLocale(language), { numeric: "auto" });
    formats.set(language, format);
  }
  return format;
}

export function relativeTime(
  target: number,
  now: number,
  language: Language = defaultLanguage,
): string {
  const format = relativeFormat(language);
  const difference = target - now;
  const distance = Math.abs(difference);
  if (distance < HOUR) return format.format(Math.round(difference / MINUTE), "minute");
  if (distance < DAY) return format.format(Math.round(difference / HOUR), "hour");
  return format.format(Math.round(difference / DAY), "day");
}
