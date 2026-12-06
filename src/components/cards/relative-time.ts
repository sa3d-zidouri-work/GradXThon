// "بعد 3 أيام"، "قبل ساعتين": how far a moment is from now, in Arabic, in the largest unit
// that reads naturally. Used for opening, closing and next-appointment times.
// Feature 4. Owner: stream 3 (app shell and cards).

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relativeFormat = new Intl.RelativeTimeFormat("ar-SA-u-nu-latn", { numeric: "auto" });

export function relativeTime(target: number, now: number): string {
  const difference = target - now;
  const distance = Math.abs(difference);
  if (distance < HOUR) return relativeFormat.format(Math.round(difference / MINUTE), "minute");
  if (distance < DAY) return relativeFormat.format(Math.round(difference / HOUR), "hour");
  return relativeFormat.format(Math.round(difference / DAY), "day");
}
