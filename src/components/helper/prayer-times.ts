// Prayer times for one day at one place, by the method named in data/prayer.json.
// Umm al-Qura (used in Saudi Arabia): Fajr when the sun is 18.5° below the horizon, Isha 90
// minutes after Maghrib (120 in Ramadan), Asr when a shadow equals its object plus the noon
// shadow. Feature 50. Owner: stream 9 (helper, live mode and prayer).
import type { PrayerFile } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { formatInZone } from "@/lib/time-zone";
import { julianDay, sunPosition, toDegrees, toRadians, wrap } from "./sun-position";

export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerTime {
  name: PrayerName;
  at: number;
}

interface CalculationMethod {
  fajrAngle: number;
  ishaMinutesAfterMaghrib: number;
  ishaMinutesInRamadan: number;
  asrShadowFactor: number;
}

const methodsByName: Record<string, CalculationMethod> = {
  UmmAlQura: {
    fajrAngle: 18.5,
    ishaMinutesAfterMaghrib: 90,
    ishaMinutesInRamadan: 120,
    asrShadowFactor: 1,
  },
};

/** The sun's upper edge touches the horizon, with the air's bending of light. */
const sunriseAngle = 0.833;
const minute = 60_000;

function isRamadan(moment: number, timeZone: string): boolean {
  const hijriMonth = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone,
    month: "numeric",
  })
    .formatToParts(new Date(moment))
    .find((part) => part.type === "month")?.value;
  return hijriMonth === "9";
}

/** Prayer times on a local date ("2027-04-15"), in order from Fajr to Isha. */
export function getPrayerTimes(
  prayer: PrayerFile,
  localDate: string,
  timeZone: string,
): PrayerTime[] {
  const method = methodsByName[prayer.method];
  if (!method) throw new Error(`data/prayer.json names an unknown method "${prayer.method}"`);
  const { latitude, longitude } = prayer.location;
  const [year, month, day] = localDate.split("-").map(Number);
  const dayStart = julianDay(year, month, day) - longitude / (15 * 24);
  const sunAt = (solarHour: number) => sunPosition(dayStart + solarHour / 24);
  const noonAt = (solarHour: number) => wrap(12 - sunAt(solarHour).equationOfTimeHours, 24);

  /** Solar hour when the sun is angleBelowHorizon degrees down (negative = up). */
  function sunAngleHour(angleBelowHorizon: number, guessHour: number): number {
    const declination = toRadians(sunAt(guessHour).declinationDegrees);
    const latitudeRadians = toRadians(latitude);
    const cosHourAngle =
      (-Math.sin(toRadians(angleBelowHorizon)) -
        Math.sin(declination) * Math.sin(latitudeRadians)) /
      (Math.cos(declination) * Math.cos(latitudeRadians));
    const hoursFromNoon = toDegrees(Math.acos(cosHourAngle)) / 15;
    return noonAt(guessHour) + (guessHour < 12 ? -hoursFromNoon : hoursFromNoon);
  }

  function asrAngle(guessHour: number): number {
    const noonGap = Math.abs(latitude - sunAt(guessHour).declinationDegrees);
    return -toDegrees(Math.atan(1 / (method.asrShadowFactor + Math.tan(toRadians(noonGap)))));
  }

  const utcMidnight = Date.UTC(year, month - 1, day);
  const momentOf = (solarHour: number) =>
    Math.round((utcMidnight + (solarHour - longitude / 15) * 3_600_000) / minute) * minute;
  const maghrib = momentOf(sunAngleHour(sunriseAngle, 18));
  const ishaMinutes = isRamadan(maghrib, timeZone)
    ? method.ishaMinutesInRamadan
    : method.ishaMinutesAfterMaghrib;

  return [
    { name: "fajr", at: momentOf(sunAngleHour(method.fajrAngle, 5)) },
    { name: "sunrise", at: momentOf(sunAngleHour(sunriseAngle, 6)) },
    { name: "dhuhr", at: momentOf(noonAt(12)) },
    { name: "asr", at: momentOf(sunAngleHour(asrAngle(13), 13)) },
    { name: "maghrib", at: maghrib },
    { name: "isha", at: maghrib + ishaMinutes * minute },
  ];
}

/** Prayer times on ceremony day, at the stadium, in the ceremony's time zone. */
export function getCeremonyDayPrayers(data: JourneyData): PrayerTime[] {
  const { ceremonyStartsAt, timeZone } = data.meta;
  const isoDateOptions = { year: "numeric", month: "2-digit", day: "2-digit" } as const;
  const ceremonyDate = formatInZone(ceremonyStartsAt, timeZone, isoDateOptions, "en-CA");
  return getPrayerTimes(data.prayer, ceremonyDate, timeZone);
}
