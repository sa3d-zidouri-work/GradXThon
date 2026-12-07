// The live 3D campus for one station: buildings, roads, lots, bus lines, safe walking paths,
// the stadium and, after the ceremony, the exit crowd, with the camera touring the station's
// places, or walking you to your seat. Features 16, 18, 21 to 24. Owner: stream 7.
"use client";

import { useCallback, useMemo, useState } from "react";
import type { JourneyData } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { ExitSimulationControls } from "@/components/exit/ExitSimulationControls";
import { useT } from "@/i18n/use-t";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { BusLines } from "./BusLines";
import { Campus } from "./Campus";
import { CampusLabels } from "./CampusLabels";
import { getCampusLabels } from "./campus-labels";
import { cameraShotFor } from "./camera-frame";
import type { CampusView } from "./campus-view";
import { ExitCrowd } from "./ExitCrowd";
import { LabelBoard } from "./label-board";
import { LabelTracker } from "./LabelTracker";
import { ParkingLots } from "./ParkingLots";
import { useCampusTour } from "./use-campus-tour";
import { useExitSimulation } from "./use-exit-simulation";
import { walkStops } from "./walk-stops";
import { WalkPaths } from "./WalkPaths";

interface CampusWorldProps {
  data: JourneyData;
  view: CampusView;
  stationId: string;
  fills: Map<string, number | null>;
  collegeCode: string;
  tier: DeviceTier;
}

export function CampusWorld({ data, view, stationId, fills, collegeCode, tier }: CampusWorldProps) {
  const t = useT();
  const overview = getCameraShot(data, "campus");
  const stops = useMemo(
    () =>
      view.cameraStops.map((places, index) =>
        cameraShotFor(places, overview.fov, `${stationId}-${index}`),
      ),
    [view, overview.fov, stationId],
  );
  const walk = useMemo(() => walkStops(view.walkRoute), [view.walkRoute]);
  const { currentStop, isWalking, stopTour, startWalk } = useCampusTour(stops, walk, stationId);
  const exit = useExitSimulation(data, tier, view.showsExitCrowd);
  const labels = useMemo(() => getCampusLabels(data, view), [data, view]);
  const [labelBoard] = useState(() => new LabelBoard());
  const colorOf = useCallback(
    (code: string) => data.colleges.find((college) => college.code === code)?.color ?? "#ffffff",
    [data],
  );

  return (
    <div className="relative isolate h-full" onPointerDown={stopTour} onWheel={stopTour}>
      <WorldCanvas shot={overview} view={currentStop} tier={tier}>
        <Campus data={data} />
        <ParkingLots data={data} yourLotId={view.yourLotId} fills={fills} />
        <BusLines data={data} yourLineId={view.yourLineId} />
        <WalkPaths paths={view.walkPaths} pins={view.pins} />
        <Stadium data={data} highlightCollegeCode={collegeCode} />
        {exit.simulation && (
          <ExitCrowd
            simulation={exit.simulation}
            clock={exit.clock}
            colorOf={colorOf}
            yourCollegeCode={collegeCode}
          />
        )}
        <LabelTracker board={labelBoard} />
      </WorldCanvas>
      <CampusLabels labels={labels} board={labelBoard} isHidden={isWalking} />
      {walk.length > 0 && (
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={isWalking ? stopTour : startWalk}
          className="absolute start-2 top-2 z-20 rounded-full bg-page/85 px-3 py-1 text-sm text-brand pointer-coarse:min-h-10"
        >
          {isWalking ? t("three.stopWalking") : `🚶 ${t("three.walkMeToMySeat")}`}
        </button>
      )}
      {exit.simulations && exit.simulation && (
        <ExitSimulationControls
          simulations={exit.simulations}
          mode={exit.mode}
          onModeChange={exit.setMode}
          clock={exit.clock}
          timeZone={data.meta.timeZone}
        />
      )}
    </div>
  );
}
