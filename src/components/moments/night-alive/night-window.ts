// The span of the living night and the moments marked on its clock: gates open, everyone
// seated, the ceremony starts, the procession, the graduate's own moment on stage, the exit
// and the last bus. Every time comes from the engine's ceremony night clock, so the marks
// agree with live mode, the exit windows and the arrival advice.
// Part of "the whole night, alive" (features 14, 42, 49). Owner: stream 4 (moments).
import type { JourneyData } from "@/contracts/domain";
import type { CeremonyNight, LivePhase } from "@/contracts/engine";
import { getCeremonyNight, getLivePhase } from "@/engine";
import { minute, nightRates } from "./night-rates";

export type NightMarkId =
  "gates-open" | "seated" | "start" | "procession" | "your-moment" | "exit" | "last-bus";

export interface NightMark {
  id: NightMarkId;
  at: number;
}

export interface NightWindow {
  from: number;
  to: number;
  night: CeremonyNight;
  /** Marks on the clock, earliest first. */
  marks: NightMark[];
}

/**
 * The night runs from a little before the gates open until a little after the last group
 * boards its bus home, whichever is later: the organizers' transfer time or the simulation's
 * last boarding.
 */
export function buildNightWindow(
  data: JourneyData,
  yourMomentAt: number | null,
  lastBoardingAt: number,
): NightWindow {
  const night = getCeremonyNight(data);
  const lastBus = Math.max(night.transferEndsAt, lastBoardingAt);
  const marks: NightMark[] = [
    { id: "gates-open", at: night.gatesOpenAt },
    { id: "seated", at: night.lastArrivalsAt },
    { id: "start", at: night.startsAt },
    { id: "procession", at: night.processionStartsAt },
    ...(yourMomentAt === null ? [] : [{ id: "your-moment" as const, at: yourMomentAt }]),
    { id: "exit", at: night.endsAt },
    { id: "last-bus", at: lastBus },
  ];
  return {
    from: night.gatesOpenAt - nightRates.leadMinutes * minute,
    to: lastBus + nightRates.tailMinutes * minute,
    night,
    marks: marks.sort((a, b) => a.at - b.at),
  };
}

/** The share of the night (0 to 1) that a moment sits at, for the clock scrubber. */
export function shareOfNight(window: NightWindow, moment: number): number {
  return Math.min(Math.max((moment - window.from) / (window.to - window.from), 0), 1);
}

export function momentAtShare(window: NightWindow, share: number): number {
  return window.from + Math.min(Math.max(share, 0), 1) * (window.to - window.from);
}

/** The phase the engine's live mode would show at this moment. */
export function phaseAt(data: JourneyData, moment: number): LivePhase {
  return getLivePhase(data, moment);
}
