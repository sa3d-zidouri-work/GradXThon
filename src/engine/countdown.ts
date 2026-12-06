// Countdown to a moment, e.g. the ceremony. Requirement: countdown to the ceremony.
// Owner: stream 2 (journey engine).
import type { Countdown } from "@/contracts/engine";

export function getCountdown(target: number, now: number): Countdown {
  const remaining = Math.max(0, target - now);
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    isOver: remaining === 0,
  };
}
