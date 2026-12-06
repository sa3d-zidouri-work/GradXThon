// The judge tour's script: one step per station, in order, each set to the first moment that
// station becomes today's station, and held long enough for its chapter and celebration.
// Plain TypeScript, tested. Feature 46 (judge tour). Owner: stream 4 (moments, sharing and
// offline).
import type { JourneyData } from "@/contracts/domain";
import { getTodayStartTimes } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { pickCelebrationSize } from "../celebration-plan";

export interface TourStep {
  stationId: string;
  title: string;
  /** The time machine's moment for this step. */
  moment: number;
  seconds: number;
}

const STEP_SECONDS = 8;
const FINALE_STEP_SECONDS = 11;
/** A minute after the station turns into today's station, so it is clearly open. */
const SETTLE_MS = 60_000;

export function isSameDay(first: number, second: number, timeZone: string): boolean {
  const day = (moment: number) => formatInZone(moment, timeZone, { dateStyle: "short" }, "en-CA");
  return day(first) === day(second);
}

export function planTourSteps(data: JourneyData): TourStep[] {
  const { ceremonyStartsAt, timeZone } = data.meta;
  const startTimes = getTodayStartTimes(data.stations);
  return data.stations.map((station) => {
    const moment = (startTimes[station.id] ?? station.opensAt) + SETTLE_MS;
    const isCeremonyDay = isSameDay(moment, ceremonyStartsAt, timeZone);
    const size = pickCelebrationSize(station, moment, ceremonyStartsAt, isCeremonyDay);
    return {
      stationId: station.id,
      title: station.title,
      moment,
      seconds: size === "finale" ? FINALE_STEP_SECONDS : STEP_SECONDS,
    };
  });
}
