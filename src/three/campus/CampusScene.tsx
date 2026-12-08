// Campus scene for the parking, buses, gate and after stations: the live 3D campus, or a
// flat map on devices without WebGL. Features 16, 21, 24 (and 28 tiers).
// Owner: stream 7 (campus, buses and exit).
"use client";

import { useMemo } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { CampusMap } from "@/components/exit/CampusMap";
import { useJourneyData } from "@/i18n/use-journey-data";
import { getCampusView } from "./campus-view";
import { CampusWorld } from "./CampusWorld";

export function CampusScene({ station, profile, graduate, tier }: StationSceneProps) {
  const data = useJourneyData();
  const view = useMemo(
    () => getCampusView(data, profile, graduate, station.id),
    [data, profile, graduate, station.id],
  );

  if (tier === "flat") return <CampusMap data={data} view={view} />;
  return (
    <CampusWorld
      data={data}
      view={view}
      stationId={station.id}
      collegeCode={profile.collegeCode}
      tier={tier}
    />
  );
}
