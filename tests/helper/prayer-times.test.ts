// Prayer times at the stadium match the published Umm al-Qura times for Dhahran.
import { describe, expect, it } from "vitest";
import { getCeremonyDayPrayers, getPrayerTimes } from "@/components/helper/prayer-times";
import { getJourneyData } from "@/data";
import { formatInZone } from "@/lib/time-zone";

const data = getJourneyData();
const clock = (moment: number) =>
  formatInZone(
    moment,
    "Asia/Riyadh",
    { hour: "2-digit", minute: "2-digit", hourCycle: "h23" },
    "en-GB",
  );

describe("getPrayerTimes", () => {
  it("matches the published Dhahran times for 6 December 2026", () => {
    const times = getPrayerTimes(data.prayer, "2026-12-06", "Asia/Riyadh").map((prayer) =>
      clock(prayer.at),
    );
    expect(times).toEqual(["04:49", "06:13", "11:30", "14:28", "16:47", "18:17"]);
  });

  it("waits two hours after Maghrib for Isha in Ramadan", () => {
    const [, , , , maghrib, isha] = getPrayerTimes(data.prayer, "2027-02-20", "Asia/Riyadh");
    expect(isha.at - maghrib.at).toBe(120 * 60_000);
  });

  it("refuses a method it does not know", () => {
    const prayer = { ...data.prayer, method: "Unknown" };
    expect(() => getPrayerTimes(prayer, "2027-04-15", "Asia/Riyadh")).toThrow(/unknown method/);
  });
});

describe("getCeremonyDayPrayers", () => {
  it("gives six times in order on ceremony day", () => {
    const prayers = getCeremonyDayPrayers(data);
    expect(prayers.map((prayer) => prayer.name)).toEqual([
      "fajr",
      "sunrise",
      "dhuhr",
      "asr",
      "maghrib",
      "isha",
    ]);
    const ceremonyDay = formatInZone(data.meta.ceremonyStartsAt, "Asia/Riyadh", {
      dateStyle: "short",
    });
    for (const prayer of prayers) {
      expect(formatInZone(prayer.at, "Asia/Riyadh", { dateStyle: "short" })).toBe(ceremonyDay);
    }
  });
});
