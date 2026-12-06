// What the phone asks of moving pictures: reduced motion (accessibility setting) and data
// saver. Card objects stay still and chapters never autoplay when either is on.
// Features 33, 34 and 40. Owner: stream 8 (chapters and card objects).
import { useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readReducedMotion(): boolean {
  return window.matchMedia(reducedMotionQuery).matches;
}

/** True when the person asked their device for less motion. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeToReducedMotion, readReducedMotion, () => true);
}

function readSaveData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData ?? false;
}

const neverChanges = () => () => {};

/** True when moving pictures may start on their own: no reduced motion and no data saver. */
export function useMayAutoplay(): boolean {
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSyncExternalStore(neverChanges, readSaveData, () => true);
  return !reducedMotion && !saveData;
}
