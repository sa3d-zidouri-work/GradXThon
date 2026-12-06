// "In 25 minutes" and "in 2 hours" in Arabic, for the prayer card and live mode.
// Features 42 and 50. Owner: stream 9 (helper, live mode and prayer).

const arabicRelativeTime = new Intl.RelativeTimeFormat("ar-u-nu-latn", { numeric: "auto" });

/** How long until a moment, in minutes under an hour and in hours after that. */
export function timeUntil(moment: number, now: number): string {
  const minutes = Math.max(0, Math.ceil((moment - now) / 60_000));
  return minutes < 60
    ? arabicRelativeTime.format(minutes, "minute")
    : arabicRelativeTime.format(Math.round(minutes / 60), "hour");
}
