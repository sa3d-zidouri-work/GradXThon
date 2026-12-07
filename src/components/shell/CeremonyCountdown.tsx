// The countdown to the ceremony in the journey header: days, hours, minutes and seconds,
// ticking with the real clock or the time machine, then a congratulation once it starts.
// Requirement: countdown to the ceremony. Feature 6. Owner: stream 3 (app shell and cards).
"use client";

import type { Gender } from "@/contracts/domain";
import { getCountdown } from "@/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { classGraduate, countdownUnitKeys } from "./shell-text";

interface CeremonyCountdownProps {
  startsAt: number;
  now: number;
  gender: Gender;
  batch: number;
}

const units = ["days", "hours", "minutes", "seconds"] as const;

export function CeremonyCountdown({ startsAt, now, gender, batch }: CeremonyCountdownProps) {
  const t = useT();
  const language = useLanguage();
  const countdown = getCountdown(startsAt, now);

  if (countdown.isOver) {
    return (
      <p className="text-center text-lg font-bold">
        {t("shell.congratulations", { name: classGraduate(gender, batch, language) })}
      </p>
    );
  }

  return (
    <div
      role="timer"
      aria-label={t("shell.countdownLabel")}
      className="flex items-center justify-between gap-3"
    >
      <p className="text-sm leading-tight text-on-brand/85">
        {t("shell.countdownLeadTop")}
        <br />
        {t("shell.countdownLeadBottom")}
      </p>
      <div className="flex gap-3 tabular-nums sm:gap-4">
        {units.map((unit) => (
          <div key={unit} className="flex min-w-9 flex-col items-center">
            <span className="text-2xl leading-none font-bold">
              {String(countdown[unit]).padStart(2, "0")}
            </span>
            <span className="mt-1 text-xs text-on-brand/80">{t(countdownUnitKeys[unit])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
