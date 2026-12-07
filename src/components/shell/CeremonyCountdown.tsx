// The countdown to the ceremony in the journey header: days, hours, minutes and seconds,
// ticking with the real clock or the time machine, then a congratulation once it starts.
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
      <p className="text-center text-lg font-bold">
        ألف مبروك يا {genderLabels[gender]} الدفعة {batch}
      </p>
    );
  }

  return (
    <div
      role="timer"
      aria-label="العد التنازلي للحفل"
      className="flex items-center justify-between gap-3"
    >
      <p className="text-sm leading-tight text-white/85">
        باقي على
        <br />
        ليلة الحفل
      </p>
      <div className="flex gap-3 tabular-nums sm:gap-4">
        {units.map((unit) => (
          <div key={unit} className="flex min-w-9 flex-col items-center">
            <span className="text-2xl leading-none font-bold">
              {String(countdown[unit]).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[0.65rem] text-white/75">{countdownUnitLabels[unit]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
