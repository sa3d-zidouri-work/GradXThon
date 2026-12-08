// Procession station scene: the whole class as gowned figures, rising from their seats in
// the official order, walking the track past the stage to the exit gate, with your figure
// glowing and your name on the stadium screens at your moment; play, pause, scrub, live on
// ceremony night, and the walk-with-me ride. Phones without 3D get it as a 2D map.
// Features 10, 14 (view) and 15. Owner: stream 6 (procession and figures).
"use client";

import { useEffect, useRef } from "react";
import type { StationSceneProps } from "@/contracts/scene";
import { ProcessionControls } from "@/components/procession/ProcessionControls";
import { ProcessionMap2D } from "@/components/procession/ProcessionMap2D";
import { FullScreenStage } from "@/components/stadium/FullScreenStage";
import { getJourneyData } from "@/data";
import { useLanguage } from "@/i18n/use-t";
import { Stadium } from "@/three/stadium/Stadium";
import { Surroundings } from "@/three/stadium/Surroundings";
import { yourMomentMessage } from "@/three/stadium/your-moment-screens";
import { getCameraShot } from "@/three/world/camera-shots";
import { useOnScreen } from "@/three/world/use-on-screen";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { FlagBearers } from "./FlagBearers";
import { isYourMomentOnStage, openProcessionClock, stopWalkWithMe } from "./procession-actions";
import { useProcessionClock } from "./procession-clock";
import { processionLook } from "./procession-look";
import { getProcessionPlan } from "./procession-plan";
import { ProcessionCrowd } from "./ProcessionCrowd";
import { RideAlongCamera } from "./RideAlongCamera";
import { RouteCarpet } from "./RouteCarpet";
import { StageMoment } from "./StageMoment";
import { useClockTicker } from "./use-clock-ticker";
import { YouInProcession } from "./YouInProcession";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ProcessionScene({ profile, graduate, tier, now }: StationSceneProps) {
  const language = useLanguage();
  // The chosen language's data, the same language as the graduate's own record, so the march
  // group names match; times and places are the same in both languages.
  const data = getJourneyData(language);
  const plan = getProcessionPlan(data, profile, graduate);
  const shot = getCameraShot(data, "procession");

  const onStage = useProcessionClock((clock) => isYourMomentOnStage(plan, clock.time, clock.speed));
  const name = profile.name ?? graduate?.name;
  const collegeName = data.colleges.find((college) => college.code === profile.collegeCode)?.name;
  const screenMessage =
    onStage && name ? yourMomentMessage(name, collegeName, language) : undefined;

  const scene = useRef<HTMLDivElement>(null);
  useClockTicker(useOnScreen(scene));
  useEffect(() => openProcessionClock(plan, now, prefersReducedMotion()), [plan, now]);
  useEffect(() => stopWalkWithMe, []);

  return (
    <FullScreenStage buttonPlace="end-2 top-12">
      <div ref={scene} className="relative h-full w-full">
        {tier === "flat" ? (
          <ProcessionMap2D plan={plan} seating={data.seating} />
        ) : (
          <WorldCanvas shot={shot} tier={tier}>
            <Surroundings />
            <Stadium
              data={data}
              highlightCollegeCode={profile.collegeCode}
              screenMessage={screenMessage}
            />
            <RouteCarpet route={data.procession.route} />
            <ProcessionCrowd plan={plan} stride={tier === "lite" ? processionLook.liteStride : 1} />
            <FlagBearers plan={plan} />
            <YouInProcession plan={plan} />
            <StageMoment plan={plan} paceSeconds={data.procession.paceSecondsPerGraduate} />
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
    </FullScreenStage>
  );
}
