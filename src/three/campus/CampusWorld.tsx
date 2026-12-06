// The live 3D campus for one station: buildings, roads, lots, bus lines and the stadium,
// with the camera touring the station's places. Features 16, 21, 24.
// Owner: stream 7 (campus, buses and exit).
"use client";

import { useMemo } from "react";
import type { JourneyData } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { BusLines } from "./BusLines";
import { Campus } from "./Campus";
import { CameraFlight } from "./CameraFlight";
import { cameraShotFor } from "./camera-frame";
import type { CampusView } from "./campus-view";
import { ParkingLots } from "./ParkingLots";
import { useCampusTour } from "./use-campus-tour";

interface CampusWorldProps {
  data: JourneyData;
  view: CampusView;
  stationId: string;
  fills: Map<string, number | null>;
  collegeCode: string;
  tier: DeviceTier;
}

export function CampusWorld({ data, view, stationId, fills, collegeCode, tier }: CampusWorldProps) {
  const overview = getCameraShot(data, "campus");
  const stops = useMemo(
    () =>
      view.cameraStops.map((places, index) =>
        cameraShotFor(places, overview.fov, `${stationId}-${index}`),
      ),
    [view, overview.fov, stationId],
  );
  const { currentStop, isTouring, stopTour } = useCampusTour(stops, stationId);

  return (
    <WorldCanvas shot={overview} tier={tier}>
      <Campus data={data} />
      <ParkingLots data={data} yourLotId={view.yourLotId} fills={fills} />
      <BusLines data={data} yourLineId={view.yourLineId} yourLotId={view.yourLotId} />
      <Stadium data={data} highlightCollegeCode={collegeCode} />
      {isTouring && <CameraFlight stop={currentStop} onGrab={stopTour} />}
    </WorldCanvas>
  );
}
