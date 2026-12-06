// True when motion should stay calm: the phone asks for reduced motion, or the graduate
// turned on easy-read mode. Celebrations then show their words without flying pieces.
// Owner: stream 4 (moments, sharing and offline).
import { useSyncExternalStore } from "react";
import { useJourneyStore } from "@/state/journey-store";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useCalmMotion(): boolean {
  const easyRead = useJourneyStore((state) => state.easyRead);
  const prefersReduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  return easyRead || prefersReduced;
}
