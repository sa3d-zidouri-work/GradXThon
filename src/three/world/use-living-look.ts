// Which moment the 3D world shows, and how it looks then. With the time machine set, the
// world follows it to the minute. Without it, the world shows the real moment on ceremony
// day, and on any other day the ceremony night itself, since that is the night every scene
// prepares the graduate for. In light mode (`daylight`) the world keeps that moment's show and
// crowd under the ceremony day's afternoon sun. Feature 44 (living clock). Owner: stream 5.
"use client";

import { useSyncExternalStore } from "react";
import { getJourneyData } from "@/data";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { daylightLook, livingLook, type LivingLook } from "./living-clock";

const minute = 60_000;
/** Shown when nobody asks for another moment: 45 minutes into the ceremony. */
const ceremonyNightOffset = 45 * minute;

function subscribeToMinutes(onTick: () => void): () => void {
  const timer = setInterval(onTick, 10_000);
  return () => clearInterval(timer);
}

const readMinute = () => Math.floor(Date.now() / minute) * minute;

/** The moment the world shows, to the minute, so scenes repaint once a minute at most. */
export function useShownMoment(): number {
  const data = getJourneyData();
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const realMinute = useSyncExternalStore(subscribeToMinutes, readMinute, () => null);
  const ceremonyNight = data.meta.ceremonyStartsAt + ceremonyNightOffset;
  if (simulatedNow !== null) return Math.floor(simulatedNow / minute) * minute;
  if (realMinute === null) return ceremonyNight;
  const day = (moment: number) => formatInZone(moment, data.meta.timeZone, { dateStyle: "short" });
  return day(realMinute) === day(data.meta.ceremonyStartsAt) ? realMinute : ceremonyNight;
}

export function useLivingLook(daylight = false): LivingLook {
  const data = getJourneyData();
  const moment = useShownMoment();
  const location = data.campus.origin ?? data.prayer.location;
  const place = {
    latitude: location.latitude,
    longitude: location.longitude,
    frameBearingDeg: data.campus.frameBearingDeg,
  };
  return (daylight ? daylightLook : livingLook)(moment, data.meta, place);
}
