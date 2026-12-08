// The judge tour's script: one step per station, in order, each set to the first moment that
// station becomes today's station. Each step leaves time for the station's chapter; a station
// with a 3D scene or panel then glides down to it; the ceremony finale lingers longest. Then
// the phone QR step and the closing screen. Plain TypeScript, tested.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
import type { JourneyData } from "@/contracts/domain";
import { getTodayStartTimes } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { formatInZone } from "@/lib/time-zone";
import type { DemoScreen } from "@/components/demo/demo-screens";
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
  /** A demo screen this step shows instead of a station (the phone QR, the closing screen). */
  screen?: DemoScreen;
  /** The label of a button on the station page the step presses (the stadium stop). */
  press?: string;
}

/** Time for the station's 5-second chapter and a look at its card. */
const STEP_SECONDS = 8;
/** A station with a scene or panel also needs time to glide down and show it. */
const SEE_STEP_SECONDS = 12;
const FINALE_EXTRA_SECONDS = 3;
/** Seconds before a "see" step glides down (it also waits for the chapter to fold). */
export const SEE_DELAY_SECONDS = 3.5;
/** A minute after the station turns into today's station, so it is clearly open. */
const SETTLE_MS = 60_000;

export function isSameDay(first: number, second: number, timeZone: string): boolean {
  const day = (moment: number) => formatInZone(moment, timeZone, { dateStyle: "short" }, "en-CA");
  return day(first) === day(second);
}

/**
 * Plans the tour. `stationIdsWithScenes` lists the stations that have a map or 3D step (from
 * the slot registry), so the tour knows where to glide down. The notes follow `language`.
 */
export function planTourSteps(
  data: JourneyData,
  stationIdsWithScenes: string[],
  language: Language = defaultLanguage,
): TourStep[] {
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
      note: tourNote(station.id, language),
      focus,
    };
  });
}

/** Seconds the phone QR step stays up before the closing screen. */
const PHONE_STEP_SECONDS = 12;

/**
 * The tour's last two steps, after the stations: the QR code that opens the same journey on a
 * phone, then the closing screen (organizers' pitch order, steps 5 and 6). They stay on the
 * last station's moment. `titles` are the two steps' names in the current language.
 */
export function closingTourSteps(
  lastStep: TourStep,
  titles: { phone: string; unique: string },
): TourStep[] {
  const base = { ...lastStep, note: null, focus: "top" as const };
  return [
    { ...base, title: titles.phone, seconds: PHONE_STEP_SECONDS, screen: "phone" },
    { ...base, title: titles.unique, seconds: 0.5, screen: "unique" },
  ];
}
