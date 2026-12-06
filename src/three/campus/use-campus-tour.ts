// Steps the camera through a station's campus stops, a few seconds each, and starts again
// when the station changes. Stops for good once the person takes the camera.
// Feature 16. Owner: stream 7 (campus, buses and exit).
import { useCallback, useEffect, useState } from "react";
import type { CameraShot } from "@/contracts/scene";

const secondsPerStop = 3.2;

export function useCampusTour(stops: CameraShot[], stationId: string) {
  const [tour, setTour] = useState({ stationId, stopIndex: 0, isTouring: true });
  if (tour.stationId !== stationId) setTour({ stationId, stopIndex: 0, isTouring: true });

  const hasNextStop = tour.isTouring && tour.stopIndex < stops.length - 1;
  useEffect(() => {
    if (!hasNextStop) return;
    const timer = setTimeout(
      () => setTour((current) => ({ ...current, stopIndex: current.stopIndex + 1 })),
      secondsPerStop * 1000,
    );
    return () => clearTimeout(timer);
  }, [hasNextStop, tour.stopIndex]);

  const stopTour = useCallback(() => setTour((current) => ({ ...current, isTouring: false })), []);
  const currentStop = stops[Math.min(tour.stopIndex, stops.length - 1)];
  return { currentStop, isTouring: tour.isTouring, stopTour };
}
