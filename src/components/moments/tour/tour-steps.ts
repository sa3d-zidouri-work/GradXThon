// The judge tour's script: one step per station, in order, each set to the first moment that
// station becomes today's station. A station with a map or 3D step shows its heading first,
// then glides down to that step; the ceremony finale lingers longest. About two minutes in
// all. Plain TypeScript, tested. Feature 46 (judge tour). Owner: stream 4 (moments, sharing
// and offline).
import type { JourneyData } from "@/contracts/domain";
import { getTodayStartTimes } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { pickCelebrationSize } from "../celebration-plan";
import { tourNote } from "./tour-notes";

/** Which part of the station page the step ends on. */
export type TourFocus = "top" | "see";

export interface TourStep {
  stationId: string;
  title: string;
  /** The time machine's moment for this step. */
  moment: number;
  seconds: number;
  /** What judges should notice here, if anything. */
  note: string | null;
  focus: TourFocus;
}

const STEP_SECONDS = 7;
/** A station with a 3D or map step needs time for its heading and then its scene. */
const SEE_STEP_SECONDS = 11;
const FINALE_EXTRA_SECONDS = 3;
/** Seconds on the station's heading before a "see" step glides down to its scene. */
export const SEE_DELAY_SECONDS = 3.5;
/** A minute after the station turns into today's station, so it is clearly open. */
const SETTLE_MS = 60_000;

export function isSameDay(first: number, second: number, timeZone: string): boolean {
  const day = (moment: number) => formatInZone(moment, timeZone, { dateStyle: "short" }, "en-CA");
  return day(first) === day(second);
}

/**
 * Plans the tour. `stationIdsWithScenes` lists the stations that have a map or 3D step (from
 * the slot registry), so the tour knows where to glide down.
 */
export function planTourSteps(data: JourneyData, stationIdsWithScenes: string[]): TourStep[] {
  const { ceremonyStartsAt, timeZone } = data.meta;
  const startTimes = getTodayStartTimes(data.stations);
  return data.stations.map((station) => {
    const moment = (startTimes[station.id] ?? station.opensAt) + SETTLE_MS;
    const isCeremonyDay = isSameDay(moment, ceremonyStartsAt, timeZone);
    const size = pickCelebrationSize(station, moment, ceremonyStartsAt, isCeremonyDay);
    const focus: TourFocus = stationIdsWithScenes.includes(station.id) ? "see" : "top";
    const baseSeconds = focus === "see" ? SEE_STEP_SECONDS : STEP_SECONDS;
    return {
      stationId: station.id,
      title: station.title,
      moment,
      seconds: baseSeconds + (size === "finale" ? FINALE_EXTRA_SECONDS : 0),
      note: tourNote(station.id),
      focus,
    };
  });
}
