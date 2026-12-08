// The countdown to the ceremony, drawn on the field inside the running track and on the start
// screen's gold card: days, hours, minutes and seconds, ticking with the real clock or the time
// machine, each digit rolling as it changes. Its labels take the color of the surface it sits
// on, so they read on both. In Arabic and English. Requirement: countdown to the ceremony.
// Feature 6. Owner: stream 3 (app shell and cards).
"use client";

import { RollingDigits } from "@/components/motion/RollingDigits";
import type { Gender } from "@/contracts/domain";
import { getCountdown } from "@/engine";
import { useT } from "@/i18n/use-t";
import { countdownUnitKeys } from "./shell-text";

interface CeremonyCountdownProps {
  startsAt: number;
  now: number;
  gender: Gender;
  batch: number;
}

const units = ["days", "hours", "minutes", "seconds"] as const;

export function CeremonyCountdown({ startsAt, now, gender, batch }: CeremonyCountdownProps) {
  const t = useT();
  const countdown = getCountdown(startsAt, now);

  if (countdown.isOver) {
    return (
      <p className="text-center text-base font-bold drop-shadow sm:text-lg">
        {t(gender === "female" ? "shell.congratsFemale" : "shell.congratsMale")}
        <br />
        <span className="text-gold">{t("shell.classBadge", { batch })}</span>
      </p>
    );
  }

  return (
    <div
      role="timer"
      aria-label={t("shell.countdownLabel")}
      className="flex flex-col items-center gap-0.5"
    >
      <p className="text-xs font-medium opacity-85">{t("shell.untilCeremonyNight")}</p>
      <div className="flex gap-2 tabular-nums drop-shadow sm:gap-3">
        {units.map((unit) => (
          <div key={unit} className="flex min-w-8 flex-col items-center">
            <span className="text-xl leading-none font-bold sm:text-2xl">
              <RollingDigits value={String(countdown[unit]).padStart(2, "0")} />
            </span>
            <span className="mt-1 text-xs opacity-80">{t(countdownUnitKeys[unit])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
