// Steps the camera through a station's campus stops, a few seconds each, or through walk
// mode's eye-level stops at a walking pace. Starts again when the station changes and stops
// for good once the person takes the camera. Features 16, 18. Owner: stream 7.
import { useCallback, useEffect, useState } from "react";
import type { CameraShot } from "@/contracts/scene";

const secondsPerStop = { tour: 3.2, walk: 0.9 };

export function useCampusTour(tourStops: CameraShot[], walkStops: CameraShot[], stationId: string) {
  const fresh = { stationId, stopIndex: 0, isTouring: true, isWalking: false };
  const [tour, setTour] = useState(fresh);
  if (tour.stationId !== stationId) setTour(fresh);

  const stops = tour.isWalking ? walkStops : tourStops;
  const hasNextStop = tour.isTouring && tour.stopIndex < stops.length - 1;
  const pace = secondsPerStop[tour.isWalking ? "walk" : "tour"];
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
  return {
    currentStop: stops[Math.min(tour.stopIndex, stops.length - 1)],
    isTouring: tour.isTouring,
    isWalking: tour.isWalking && tour.isTouring,
    stopTour,
    startWalk,
  };
}
