// A strip across the top while the time machine is on, so nobody mistakes a simulated day for
// today, with one tap back to the real clock. In Arabic and English. Feature 3.
// Owner: stream 3 (app shell and cards).
"use client";

import { localeOf } from "@/i18n/language";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { ClockIcon } from "./icons";

export function TimeMachineBanner({ now, timeZone }: { now: number; timeZone: string }) {
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const t = useT();
  const language = useLanguage();
  const locale = localeOf(language);
  if (simulatedNow === null) return null;
  const date = formatInZone(
    now,
    timeZone,
    // English runs longer than Arabic: a short weekday keeps the time in view on phones.
    { weekday: language === "en" ? "short" : "long", day: "numeric", month: "long" },
    locale,
  );
  const time = formatInZone(now, timeZone, { timeStyle: "short" }, locale);

  return (
    <div
      role="status"
      className="sticky top-0 z-30 border-b border-brand/30 bg-page-deep/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm sm:px-6">
        <p className="flex min-w-0 items-center gap-2">
          <ClockIcon className="size-4 shrink-0 text-brand" />
          <span className="truncate">
            {t("shell.timeMachineOn")} <b>{t("shell.dateAndTime", { date, time })}</b>
          </span>
        </p>
        <button
          type="button"
          onClick={() => setSimulatedNow(null)}
          className="shrink-0 rounded-full bg-brand px-3 py-1 font-bold pointer-coarse:min-h-10 text-on-brand"
        >
          {t("shell.backToNow")}
        </button>
      </div>
    </div>
  );
}
