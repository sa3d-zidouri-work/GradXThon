// Certificate station scene: the whole class as gowned figures, rising from their seats in
// the official order, walking the track and over the stage and back, with your figure
// glowing; play, pause, scrub, live on ceremony night, and the walk-with-me ride. Phones
// without 3D get the same procession as a 2D map.
// Features 10, 14 (view) and 15. Owner: stream 6 (procession and figures).
"use client";

import { useEffect } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { ProcessionControls } from "@/components/procession/ProcessionControls";
import { ProcessionMap2D } from "@/components/procession/ProcessionMap2D";
import { getJourneyData } from "@/data";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { FlagBearers } from "./FlagBearers";
import { openProcessionClock, stopWalkWithMe } from "./procession-actions";
import { processionLook } from "./procession-look";
import { getProcessionPlan } from "./procession-plan";
import { ProcessionCrowd } from "./ProcessionCrowd";
import { RideAlongCamera } from "./RideAlongCamera";
import { StageMoment } from "./StageMoment";
import { useClockTicker } from "./use-clock-ticker";
import { YouInProcession } from "./YouInProcession";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ProcessionScene({ profile, graduate, tier, now }: StationSceneProps) {
  const data = getJourneyData();
  const plan = getProcessionPlan(data, profile, graduate);
  const shot = getCameraShot(data, "certificate");

  useClockTicker();
  useEffect(() => openProcessionClock(plan, now, prefersReducedMotion()), [plan, now]);
  useEffect(() => stopWalkWithMe, []);

  return (
    <div className="relative h-full w-full">
      {tier === "flat" ? (
        <ProcessionMap2D plan={plan} seating={data.seating} />
      ) : (
        <WorldCanvas shot={shot} tier={tier}>
          <Stadium data={data} highlightCollegeCode={profile.collegeCode} />
          <ProcessionCrowd plan={plan} stride={tier === "lite" ? processionLook.liteStride : 1} />
          <FlagBearers plan={plan} />
          <YouInProcession plan={plan} />
          <StageMoment
            plan={plan}
            stage={data.seating.stage}
            paceSeconds={data.procession.paceSecondsPerGraduate}
          />
          <RideAlongCamera plan={plan} shot={shot} />
        </WorldCanvas>
      )}
      <ProcessionControls
        plan={plan}
        now={now}
        timeZone={data.meta.timeZone}
        canRide={tier !== "flat"}
      />
    </div>
  );
}
