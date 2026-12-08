// "When", in Arabic and English: is the station open now, when does it open or close, and the
// next appointment, each with how far away it is (kept on one line, so "in 3 days" never wraps
// apart). A lone tile takes the whole row. Requirement: next appointment. Feature 4.
// Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { CalendarIcon, ClockIcon } from "@/components/shell/icons";
import { localeOf, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { relativeTime } from "./relative-time";

interface CardTimingProps {
  station: StationView;
  now: number;
  timeZone: string;
}

const statusWords: Record<StationView["status"], MessageKey> = {
  open: "cards.timingOpen",
  upcoming: "cards.timingUpcoming",
  done: "cards.timingDone",
};

interface DistanceProps {
  at: number;
  now: number;
  language: Language;
  className?: string;
}

/** "in 115 days" as one unbreakable phrase. */
function Distance({ at, now, language, className = "" }: DistanceProps) {
  return (
    <span className={`whitespace-nowrap ${className}`}>{relativeTime(at, now, language)}</span>
  );
}

export function CardTiming({ station, now, timeZone }: CardTimingProps) {
  const t = useT();
  const language = useLanguage();
  const locale = localeOf(language);
  const fullDate = (moment: number) =>
    formatInZone(moment, timeZone, { weekday: "long", day: "numeric", month: "long" }, locale) +
    " · " +
    formatInZone(moment, timeZone, { timeStyle: "short" }, locale);
  const statusMoment = station.status === "upcoming" ? station.opensAt : station.closesAt;
  const deadline = station.nextDeadline;

  return (
    <div className={`grid gap-3 ${deadline ? "sm:grid-cols-2" : ""}`}>
      <div className="flex gap-3 rounded-2xl bg-page p-4">
        <ClockIcon className="mt-0.5 size-5 shrink-0 text-brand" />
        <div>
          <p className="font-semibold">
            {t(statusWords[station.status])}{" "}
            <Distance at={statusMoment} now={now} language={language} />
          </p>
          <p className="text-sm text-ink-quiet">{fullDate(statusMoment)}</p>
        </div>
      </div>
      {deadline && (
        <div className="flex gap-3 rounded-2xl bg-page p-4">
          <CalendarIcon className="mt-0.5 size-5 shrink-0 text-brand" />
          <div>
            <p className="font-semibold">
              {deadline.label}{" "}
              <Distance
                at={deadline.at}
                now={now}
                language={language}
                className="font-normal text-brand"
              />
            </p>
            <p className="text-sm text-ink-quiet">{fullDate(deadline.at)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
