// Prayer times and prayer spots for ceremony day, shown on the gate station (feature 50).
// Times are worked out for the stadium's location; the prayers between this station opening
// and the ceremony start are marked, and on ceremony day the next prayer counts down.
// Spots the organizers have not confirmed (prayer.json estimate) are labelled as estimates.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { screenLocale } from "@/components/exit/screen-locale";
import type { StationPanelProps } from "@/contracts/scene";
import type { Language } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { prayerLabel, prayerMethodLabel } from "./prayer-labels";
import { getCeremonyDayPrayers, type PrayerTime } from "./prayer-times";
import { timeUntil } from "./relative-time";

/** Sunrise is a time, not a prayer, so the card leaves it out. */
const shownPrayers = new Set(["fajr", "dhuhr", "asr", "maghrib", "isha"]);
const hour = 3_600_000;

/** "11:40" and its morning or evening mark apart, so five times fit side by side on a phone. */
function clockAndPeriod(moment: number, timeZone: string, language: Language) {
  const parts = new Intl.DateTimeFormat(screenLocale(language), {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date(moment));
  const valueOf = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return { clock: `${valueOf("hour")}:${valueOf("minute")}`, period: valueOf("dayPeriod") };
}

interface PrayerCellProps {
  prayer: PrayerTime;
  timeZone: string;
  isOnCampus: boolean;
  isNext: boolean;
  language: Language;
}

function PrayerCell({ prayer, timeZone, isOnCampus, isNext, language }: PrayerCellProps) {
  const { clock, period } = clockAndPeriod(prayer.at, timeZone, language);
  return (
    <li
      aria-current={isNext ? "time" : undefined}
      className={`flex flex-col rounded-md border px-1 py-2 ${
        isOnCampus ? "border-brand/70 bg-brand/10" : "border-line text-ink-quiet"
      }`}
    >
      <span className="text-xs">{prayerLabel(language, prayer.name)}</span>
      <span className="font-bold tabular-nums">{clock}</span>
      <span className="text-xs">{period}</span>
    </li>
  );
}

export function PrayerTimesCard({ station, profile, now }: StationPanelProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const { timeZone, ceremonyStartsAt } = data.meta;
  const prayers = getCeremonyDayPrayers(data).filter((prayer) => shownPrayers.has(prayer.name));
  const isOnCampus = (moment: number) => moment >= station.opensAt && moment <= ceremonyStartsAt;
  const nextPrayer = prayers.find((prayer) => prayer.at > now && prayer.at - now < 12 * hour);
  const spots = data.prayer.spots.filter(
    (spot) => spot.forGender === "all" || spot.forGender === profile.gender,
  );

  return (
    <section
      aria-labelledby="prayer-title"
      className="flex flex-col gap-3 rounded-lg border border-line p-3"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-1">
        <h3 id="prayer-title" className="font-bold">
          {t("helper.prayerTitle")}
        </h3>
        <p className="text-sm text-ink-quiet">
          {formatInZone(ceremonyStartsAt, timeZone, { dateStyle: "full" }, screenLocale(language))}
        </p>
      </header>

      <ol className="grid grid-cols-5 gap-1 text-center">
        {prayers.map((prayer) => (
          <PrayerCell
            key={prayer.name}
            prayer={prayer}
            timeZone={timeZone}
            isOnCampus={isOnCampus(prayer.at)}
            isNext={prayer === nextPrayer}
            language={language}
          />
        ))}
      </ol>

      <p className="text-sm text-ink-quiet">
        <span className="me-1 inline-block size-2 rounded-full bg-brand" aria-hidden />
        {t("helper.shadedTimes")}
      </p>

      {nextPrayer && (
        <p className="font-bold text-brand">
          {t("helper.nextPrayer", {
            prayer: prayerLabel(language, nextPrayer.name),
            when: timeUntil(nextPrayer.at, now, language),
          })}
        </p>
      )}

      {spots.length > 0 && (
        <section aria-label={t("helper.prayerSpots")}>
          <h4 className="text-sm font-bold">
            {t("helper.nearbySpots")}
            {data.prayer.estimate && (
              <span className="font-normal text-ink-quiet">{t("helper.spotsEstimateTag")}</span>
            )}
          </h4>
          <ul className="list-disc ps-5 text-sm">
            {spots.map((spot) => (
              <li key={spot.id}>{spot.name}</li>
            ))}
          </ul>
          {data.prayer.estimate && (
            <p className="text-xs text-ink-quiet">{t("helper.spotsEstimate")}</p>
          )}
        </section>
      )}

      <p className="text-xs text-ink-quiet">
        {t("helper.calculatedFor", { method: prayerMethodLabel(language, data.prayer.method) })}
      </p>
    </section>
  );
}
