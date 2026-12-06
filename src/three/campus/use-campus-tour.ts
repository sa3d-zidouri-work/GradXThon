// Steps the camera through a station's campus stops, a few seconds each, or through walk
// mode's eye-level stops at a walking pace. Opens on the overview for a moment so the first
// stop is a flight, starts again when the station changes, and stops for good once the person
// takes the camera. Features 16, 18. Owner: stream 7 (campus, buses and exit).
import { useCallback, useEffect, useState } from "react";
import type { CameraShot } from "@/contracts/scene";

const secondsPerStop = { overview: 0.8, tour: 3.2, walk: 0.9 };
/** Before the first stop: the canvas still shows its opening overview. */
const onOverview = -1;

export function useCampusTour(tourStops: CameraShot[], walkStops: CameraShot[], stationId: string) {
  const fresh = { stationId, stopIndex: onOverview, isTouring: true, isWalking: false };
  const [tour, setTour] = useState(fresh);
  if (tour.stationId !== stationId) setTour(fresh);

  const stops = tour.isWalking ? walkStops : tourStops;
  const hasNextStop = tour.isTouring && tour.stopIndex < stops.length - 1;
  const pace =
    tour.stopIndex === onOverview
      ? secondsPerStop.overview
      : secondsPerStop[tour.isWalking ? "walk" : "tour"];
  useEffect(() => {
    if (!hasNextStop) return;
    const timer = setTimeout(
      () => setTour((current) => ({ ...current, stopIndex: current.stopIndex + 1 })),
      pace * 1000,
    );
    return () => clearTimeout(timer);
  }, [hasNextStop, pace, tour.stopIndex]);

  const stopTour = useCallback(() => setTour((current) => ({ ...current, isTouring: false })), []);
  const startWalk = useCallback(
    () => setTour((current) => ({ ...current, stopIndex: 0, isTouring: true, isWalking: true })),
    [],
  );
  const currentStop: CameraShot | null =
    tour.stopIndex === onOverview ? null : stops[Math.min(tour.stopIndex, stops.length - 1)];
  return { currentStop, isWalking: tour.isWalking && tour.isTouring, stopTour, startWalk };
}
