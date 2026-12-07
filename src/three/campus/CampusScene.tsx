// Campus scene for the parking, buses, gate and after stations: the live 3D campus, or a
// flat map on devices without WebGL. Features 16, 21, 24 (and 28 tiers).
// Owner: stream 7 (campus, buses and exit).
"use client";

import { useMemo } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { CampusMap } from "@/components/exit/CampusMap";
import { estimateAllLotFills } from "@/components/exit/lot-fill";
import { getJourneyData } from "@/data";
import { useLanguage } from "@/i18n/use-t";
import { getCampusView } from "./campus-view";
import { CampusWorld } from "./CampusWorld";

export function CampusScene({ station, profile, graduate, tier, now }: StationSceneProps) {
  const data = getJourneyData(useLanguage());
  const view = useMemo(
    () => getCampusView(data, profile, graduate, station.id),
    [data, profile, graduate, station.id],
  );
  const fills = estimateAllLotFills(data, now);

  if (tier === "flat") return <CampusMap data={data} view={view} fills={fills} />;
  return (
    <CampusWorld
      data={data}
      view={view}
      stationId={station.id}
      fills={fills}
      collegeCode={profile.collegeCode}
      tier={tier}
    />
  );
}
