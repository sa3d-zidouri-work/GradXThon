// Time zone helpers. The organizers write times as Riyadh local time without an offset;
// these turn them into exact moments and back, for any time zone named in the data.
// Owner: integration.

const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = partsFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    partsFormatterCache.set(timeZone, formatter);
  }
  return formatter;
}

/** How far the time zone is ahead of UTC at that moment, in milliseconds. */
function zoneOffsetMs(epochMs: number, timeZone: string): number {
  const parts = partsFormatter(timeZone).formatToParts(new Date(epochMs));
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asIfUtc = Date.UTC(
    part("year"),
    part("month") - 1,
    part("day"),
    part("hour"),
    part("minute"),
    part("second"),
  );
  return asIfUtc - (epochMs - (epochMs % 1000));
}

/** "2027-04-15T20:00" read as local time in timeZone -> epoch milliseconds. */
export function zonedLocalToEpoch(localDateTime: string, timeZone: string): number {
  const [datePart, timePart = "00:00"] = localDateTime.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const asIfUtc = Date.UTC(year, month - 1, day, hour, minute);
  return asIfUtc - zoneOffsetMs(asIfUtc, timeZone);
}

/** Formats a moment in the given time zone, in Arabic by default. */
export function formatInZone(
  epochMs: number,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
  locale = "ar-SA-u-nu-latn",
): string {
  return new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(new Date(epochMs));
}
