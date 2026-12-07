// The graduate's night as a row of steps with their times: done steps are ticked and the
// current one glows, so the family sees how far the night has come, in the chosen language.
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
"use client";

import { useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import type { CompanionStep } from "./family-companion";
import { companionStepLabels } from "./family-companion-text";

const stepStyles: Record<CompanionStep["state"], string> = {
  done: "border-line text-ink-quiet",
  now: "border-brand bg-brand font-bold text-on-brand",
  next: "border-line",
};

interface CompanionStepsProps {
  steps: CompanionStep[];
  timeZone: string;
  /** The locale for the times; undefined keeps the Arabic default. */
  locale?: string;
}

export function CompanionSteps({ steps, timeZone, locale }: CompanionStepsProps) {
  const t = useT();
  return (
    <ol aria-label={t("share.stepsLabel")} className="grid auto-cols-fr grid-flow-col gap-1">
      {steps.map((step) => (
        <li
          key={step.stage}
          aria-current={step.state === "now" ? "step" : undefined}
          className={`flex min-w-0 flex-col items-center rounded-md border px-0.5 py-1 text-center hyphens-auto text-[0.6875rem] leading-tight ${stepStyles[step.state]}`}
        >
          <span>
            {step.state === "done" && <span aria-hidden>✓ </span>}
            {t(companionStepLabels[step.stage])}
          </span>
          <span className="tabular-nums">
            {formatInZone(step.startsAt, timeZone, { timeStyle: "short" }, locale)}
          </span>
        </li>
      ))}
    </ol>
  );
}
