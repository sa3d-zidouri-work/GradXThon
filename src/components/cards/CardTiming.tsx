// "When": is the station open now, when does it open or close, and the next appointment, each
// with how far away it is. Requirement: next appointment. Feature 4.
// Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { dateLocale } from "@/components/shell/date-locale";
import { CalendarIcon, ClockIcon } from "@/components/shell/icons";
import type { Language } from "@/i18n/language";
import { useLanguage, useT, type Translator } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { relativeTime } from "./relative-time";

interface CardTimingProps {
  station: StationView;
  now: number;
  timeZone: string;
}

function statusLine(station: StationView, now: number, t: Translator, language: Language) {
  if (station.status === "open") {
    return t("cards.openClosesIn", { when: relativeTime(station.closesAt, now, language) });
  }
  if (station.status === "upcoming") {
    return t("cards.opensIn", { when: relativeTime(station.opensAt, now, language) });
  }
  return t("cards.endedAgo", { when: relativeTime(station.closesAt, now, language) });
}

export function CardTiming({ station, now, timeZone }: CardTimingProps) {
  const t = useT();
  const language = useLanguage();
  const locale = dateLocale(language);
  const fullDate = (moment: number) =>
    formatInZone(moment, timeZone, { weekday: "long", day: "numeric", month: "long" }, locale) +
    " · " +
    formatInZone(moment, timeZone, { timeStyle: "short" }, locale);
  const statusMoment = station.status === "upcoming" ? station.opensAt : station.closesAt;
  const deadline = station.nextDeadline;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex gap-3 rounded-2xl bg-page p-4">
        <ClockIcon className="mt-0.5 size-5 shrink-0 text-brand" />
        <div>
          <p className="font-semibold">{statusLine(station, now, t, language)}</p>
          <p className="text-sm text-ink-quiet">{fullDate(statusMoment)}</p>
        </div>
      </div>
      {deadline && (
        <div className="flex gap-3 rounded-2xl bg-page p-4">
          <CalendarIcon className="mt-0.5 size-5 shrink-0 text-brand" />
          <div>
            <p className="font-semibold">
              {deadline.label}{" "}
              <span className="font-normal text-brand">
                {relativeTime(deadline.at, now, language)}
              </span>
            </p>
            <p className="text-sm text-ink-quiet">{fullDate(deadline.at)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
