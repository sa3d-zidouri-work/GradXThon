// Where the sun is on a given day: its declination and the equation of time, from the
// standard low-precision solar formulas (good to about a minute, enough for prayer times).
// Feature 50. Owner: stream 9 (helper, live mode and prayer).

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
export const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Wraps a value into [0, size), e.g. an angle into 0-360 degrees. */
export function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** The Julian day number at 0:00 UTC of a calendar date. */
export function julianDay(year: number, month: number, day: number): number {
  const shiftedYear = month <= 2 ? year - 1 : year;
  const shiftedMonth = month <= 2 ? month + 12 : month;
  const century = Math.floor(shiftedYear / 100);
  const gregorianCorrection = 2 - century + Math.floor(century / 4);
  return (
    Math.floor(365.25 * (shiftedYear + 4716)) +
    Math.floor(30.6001 * (shiftedMonth + 1)) +
    day +
    gregorianCorrection -
    1524.5
  );
}

export interface SunPosition {
  declinationDegrees: number;
  /** How far sundial time runs ahead of clock time, in hours. */
  equationOfTimeHours: number;
}

export function sunPosition(julianDate: number): SunPosition {
  const daysSince2000 = julianDate - 2451545.0;
  const meanAnomaly = toRadians(wrap(357.529 + 0.98560028 * daysSince2000, 360));
  const meanLongitude = wrap(280.459 + 0.98564736 * daysSince2000, 360);
  const eclipticLongitude = toRadians(
    wrap(meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly), 360),
  );
  const obliquity = toRadians(23.439 - 0.00000036 * daysSince2000);
  const rightAscensionHours =
    toDegrees(
      Math.atan2(Math.cos(obliquity) * Math.sin(eclipticLongitude), Math.cos(eclipticLongitude)),
    ) / 15;
  return {
    declinationDegrees: toDegrees(Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude))),
    equationOfTimeHours: meanLongitude / 15 - wrap(rightAscensionHours, 24),
  };
}
