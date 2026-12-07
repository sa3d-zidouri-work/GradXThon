// The countdown to the ceremony, drawn on the field inside the running track: days, hours,
// minutes and seconds, ticking with the real clock or the time machine.
// Requirement: countdown to the ceremony. Feature 6. Owner: stream 3 (app shell and cards).
import type { Gender } from "@/contracts/domain";
import { getCountdown } from "@/engine";
import { countdownUnitLabels, genderLabels } from "./shell-text";

interface CeremonyCountdownProps {
  startsAt: number;
  now: number;
  gender: Gender;
  batch: number;
}

const units = ["days", "hours", "minutes", "seconds"] as const;

export function CeremonyCountdown({ startsAt, now, gender, batch }: CeremonyCountdownProps) {
  const countdown = getCountdown(startsAt, now);

  if (countdown.isOver) {
    return (
      <p className="text-center text-base font-bold drop-shadow sm:text-lg">
        ألف مبروك يا {genderLabels[gender]}
        <br />
        <span className="text-brand">الدفعة {batch}</span>
      </p>
    );
  }

  return (
    <div
      role="timer"
      aria-label="العد التنازلي للحفل"
      className="flex flex-col items-center gap-0.5"
    >
      <p className="text-[0.65rem] font-medium text-white/80 sm:text-xs">حتى ليلة الحفل</p>
      <div className="flex gap-2 tabular-nums drop-shadow sm:gap-3">
        {units.map((unit) => (
          <div key={unit} className="flex min-w-8 flex-col items-center">
            <span className="text-xl leading-none font-bold sm:text-2xl">
              {String(countdown[unit]).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[0.6rem] text-white/75 sm:text-xs">
              {countdownUnitLabels[unit]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
