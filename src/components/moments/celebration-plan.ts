// How big a station's celebration is, and how much of each effect it throws. Plain
// TypeScript (no React), so the rules are unit tested. Features 8 (celebration per station,
// biggest on ceremony day) and 19 (cap toss and fireworks finale).
// Owner: stream 4 (moments, sharing and offline).
import type { Station } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { getStationStatus } from "@/engine";

export type CelebrationSize = "small" | "big" | "finale";

/**
 * A station celebrates once it has opened. On ceremony day every station celebrates big,
 * and the stations that start with the ceremony itself (the procession and after) get the
 * finale. Upcoming stations do not celebrate: null.
 */
export function pickCelebrationSize(
  station: Station,
  now: number,
  ceremonyStartsAt: number,
  isCeremonyDay: boolean,
): CelebrationSize | null {
  if (getStationStatus(station, now) === "upcoming") return null;
  if (!isCeremonyDay) return "small";
  return station.opensAt >= ceremonyStartsAt ? "finale" : "big";
}

/** How much each effect throws, and for how long. */
export interface EffectBudget {
  confetti: number;
  caps: number;
  fireworks: number;
  durationMs: number;
}

const fullBudgets: Record<CelebrationSize, EffectBudget> = {
  small: { confetti: 160, caps: 0, fireworks: 0, durationMs: 2800 },
  big: { confetti: 300, caps: 140, fireworks: 0, durationMs: 4200 },
  finale: { confetti: 360, caps: 1000, fireworks: 10, durationMs: 8500 },
};

/**
 * Lite phones get about a third of the pieces; the timing stays the same. Only women wear
 * the mortarboard at KFUPM (men wear the ghutra), so a man's celebration throws no caps and
 * half as much confetti again instead.
 */
export function effectBudget(
  size: CelebrationSize,
  tier: DeviceTier,
  throwsCaps = true,
): EffectBudget {
  const sized = fullBudgets[size];
  const full = throwsCaps
    ? sized
    : { ...sized, caps: 0, confetti: Math.round(sized.confetti * 1.5) };
  if (tier === "full") return full;
  return {
    confetti: Math.round(full.confetti / 3),
    caps: Math.round(full.caps / 4),
    fireworks: Math.ceil(full.fireworks / 2),
    durationMs: full.durationMs,
  };
}

/** Each firework shell launches this long after the one before it. */
const SHELL_SPACING_SECONDS = 0.45;
/** The first shell leaves as the caps reach the top of their throw. */
const FIRST_LAUNCH_SECONDS = 0.9;
/** Seconds from launch to burst. */
export const SHELL_RISE_SECONDS = 0.85;
/** Seconds a spark glows after its shell bursts. */
export const SPARK_LIFE_SECONDS = 1.9;

/** When each shell launches, in seconds after the celebration starts. */
export function fireworkLaunchTimes(count: number): number[] {
  return Array.from(
    { length: count },
    (_, index) => FIRST_LAUNCH_SECONDS + index * SHELL_SPACING_SECONDS,
  );
}

/** When each shell bursts; the sound and the vibration follow these beats. */
export function fireworkBurstTimes(count: number): number[] {
  return fireworkLaunchTimes(count).map((launch) => launch + SHELL_RISE_SECONDS);
}
