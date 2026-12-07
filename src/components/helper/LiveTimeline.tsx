// The ceremony night as a row of steps with their times, like a flight status board: done
// steps are ticked, the current one glows. Feature 42.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { screenLocale } from "@/components/exit/screen-locale";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import type { LiveTimelineStep } from "./live-status";
import { livePhaseShortLabels } from "./live-phase-labels";

const stepStyles: Record<LiveTimelineStep["state"], string> = {
  done: "border-line text-ink-quiet",
  now: "border-brand bg-brand text-on-brand font-bold",
  next: "border-line",
};

export function LiveTimeline({ steps, timeZone }: { steps: LiveTimelineStep[]; timeZone: string }) {
  const language = useLanguage();
  const t = useT();
  return (
    <ol aria-label={t("helper.nightProgramme")} className="flex gap-1 overflow-x-auto pb-1">
      {steps.map((step) => (
        <li
          key={step.phase}
          aria-current={step.state === "now" ? "step" : undefined}
          className={`flex min-w-fit flex-1 flex-col items-center rounded-md border px-1.5 py-1 text-xs whitespace-nowrap ${stepStyles[step.state]}`}
        >
          <span>
            {step.state === "done" && <span aria-hidden>✓ </span>}
            {t(livePhaseShortLabels[step.phase])}
          </span>
          <span className="tabular-nums">
            {formatInZone(step.startsAt, timeZone, { timeStyle: "short" }, screenLocale(language))}
          </span>
        </li>
      ))}
    </ol>
  );
}
