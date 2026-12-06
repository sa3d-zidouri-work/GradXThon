// The current moment for the whole app: the time machine's moment when set, otherwise the
// real clock, ticking once a second. Returns null until the page is running in the browser,
// so server and browser render the same first frame. Owner: integration.

import { useSyncExternalStore } from "react";
import { useJourneyStore } from "./journey-store";

function subscribeToClock(onTick: () => void): () => void {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

function readClock(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

export function useNow(): number | null {
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const realNow = useSyncExternalStore(subscribeToClock, readClock, () => null);
  if (realNow === null) return null;
  return simulatedNow ?? realNow;
}
