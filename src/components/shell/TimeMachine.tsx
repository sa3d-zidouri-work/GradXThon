// The time machine: slide to any moment of the journey, step a day or an hour, or jump straight
// to the day a station opens, the rehearsal or the ceremony; the cards, the track and the
// countdown all follow. In Arabic and English. Feature 3 (requirement: a date-change tool).
// Owner: stream 3 (app shell and cards).
"use client";

import { localeOf } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { clampToRange, eveningStops, stationStops, timeMachineRange } from "./time-machine-stops";

const HOUR = 3_600_000;
const steps: { label: MessageKey; by: number }[] = [
  { label: "shell.dayBack", by: -24 * HOUR },
  { label: "shell.hourBack", by: -HOUR },
  { label: "shell.hourAhead", by: HOUR },
  { label: "shell.dayAhead", by: 24 * HOUR },
];

const chip = "rounded-full bg-page px-3 py-1.5 text-sm transition-colors hover:bg-subtle";

interface TimeMachineProps {
  now: number;
  /** Called after a jump to a station's day or an evening, so the screen can show the card. */
  onJump?: () => void;
}

export function TimeMachine({ now, onJump }: TimeMachineProps) {
  const { stations, meta } = useJourneyData();
  const t = useT();
  const language = useLanguage();
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const range = timeMachineRange(stations);
  const stationJumps = stationStops(stations);
  const goTo = (moment: number) => setSimulatedNow(clampToRange(moment, range));
  const jumpTo = (moment: number) => {
    goTo(moment);
    onJump?.();
  };
  const show = (options: Intl.DateTimeFormatOptions) =>
    formatInZone(now, meta.timeZone, options, localeOf(language));
  // The slider runs from the start of the line (right in Arabic, left in English), so tick
  // marks are measured from the start side.
  const placeOnSlider = (moment: number) =>
    `${((clampToRange(moment, range) - range.first) / (range.last - range.first)) * 100}%`;

  return (
    <section
      id="time-machine"
      aria-label={t("shell.timeMachine")}
      className="flex animate-rise flex-col gap-4 rounded-3xl border border-brand/30 bg-card p-4 sm:p-5"
    >
      <div>
        <h2 className="font-bold text-brand">{t("shell.timeMachine")}</h2>
        <p className="text-sm text-ink-quiet">{t("shell.timeMachineIntro")}</p>
      </div>

      <p aria-live="polite" className="text-xl leading-snug font-bold">
        {show({ weekday: "long", day: "numeric", month: "long" })}
        <span className="block text-base font-medium text-ink-quiet">
          {show({ year: "numeric" })} · {show({ timeStyle: "short" })}
        </span>
      </p>

      <div>
        <input
          type="range"
          aria-label={t("shell.pickMoment")}
          min={range.first}
          max={range.last}
          step={30 * 60_000}
          value={clampToRange(now, range)}
          onChange={(event) => goTo(Number(event.target.value))}
          className="h-8 w-full cursor-pointer accent-brand"
        />
        <div aria-hidden="true" className="pointer-events-none relative mx-2 h-2">
          {stationJumps.map((stop) => (
            <span
              key={stop.order}
              className="absolute top-0 h-2 w-px bg-line-strong"
              style={{ insetInlineStart: placeOnSlider(stop.at) }}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {steps.map((step) => (
          <button
            key={step.label}
            type="button"
            onClick={() => goTo(now + step.by)}
            className="h-10 rounded-xl border border-line text-sm font-medium transition-colors hover:border-brand"
          >
            {t(step.label)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-ink-quiet">{t("shell.jumpToStationDay")}</p>
        <div className="flex flex-wrap gap-1.5">
          {stationJumps.map((stop) => (
            <button
              key={stop.order}
              type="button"
              title={stop.label}
              aria-label={t("shell.stationDay", { order: stop.order, title: stop.label })}
              onClick={() => jumpTo(stop.at)}
              className="size-11 rounded-full bg-page text-sm font-bold tabular-nums sm:size-9 transition-colors hover:bg-brand hover:text-on-brand"
            >
              {stop.order}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {eveningStops(meta, language).map((stop) => (
          <button key={stop.label} type="button" onClick={() => jumpTo(stop.at)} className={chip}>
            {stop.label}
          </button>
        ))}
      </div>
    </section>
  );
}
