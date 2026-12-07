// The 3D world of "ليلة الحفل": the stadium at night with the show on, every graduate in
// their gown in their chair, your college glowing, your light pillar, your gold way from the
// gate, the procession, and the camera flying to each chapter's shot.
// Features 9 to 15. Owner: stream 5 (3D stadium and world).
"use client";

import { useMemo } from "react";
import type { CeremonyChapter, CeremonyNight } from "@/components/ceremony/ceremony-chapters";
import type { JourneyData } from "@/contracts/domain";
import type { DeviceTier, Vec3 } from "@/contracts/scene";
import { FlagBearers } from "@/three/procession/FlagBearers";
import { processionLook } from "@/three/procession/procession-look";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import { ProcessionCrowd } from "@/three/procession/ProcessionCrowd";
import { RideAlongCamera } from "@/three/procession/RideAlongCamera";
import { StageMoment } from "@/three/procession/StageMoment";
import { YouInProcession } from "@/three/procession/YouInProcession";
import { LightPillar } from "@/three/stadium/LightPillar";
import type { ScreenMessage } from "@/three/stadium/screen-feed";
import { chairViewShot } from "@/three/stadium/seat-view";
import { Stadium } from "@/three/stadium/Stadium";
import { Surroundings } from "@/three/stadium/Surroundings";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { ceremonyNight as nightLighting } from "@/three/world/world-settings";
import { AutoOrbit } from "./AutoOrbit";
import { GoldRoute } from "./GoldRoute";
import { PanelShift } from "./PanelShift";
import { ZoneGlow } from "./ZoneGlow";

interface CeremonyWorldProps {
  data: JourneyData;
  tier: DeviceTier;
  night: CeremonyNight;
  chapter: CeremonyChapter;
  plan: ProcessionPlan;
  collegeCode: string;
  /** Sitting in your own chair: the camera takes your eyes. */
  sitting: boolean;
  screenMessage?: ScreenMessage;
}

const pillarChapters = new Set(["zone", "seat", "route"]);

export function CeremonyWorld(props: CeremonyWorldProps) {
  const { data, tier, night, chapter, plan, sitting } = props;
  const { seat } = night;
  const { stage } = data.seating;
  const view = useMemo(
    () => (sitting && seat ? chairViewShot(seat, stage) : chapter.shot),
    [sitting, seat, stage, chapter.shot],
  );
  // The first frame starts high and far, so opening the night is one long flight in.
  const establishing = useMemo(() => {
    const opening = night.chapters[0].shot;
    const [x, y, z] = opening.position;
    return { ...opening, id: "seat:night-arrival", position: [x * 2.1, y * 2.6, z * 2.1] as Vec3 };
  }, [night]);
  const nightSky = data.meta.ceremonyStartsAt + 45 * 60_000;

  return (
    <WorldCanvas
      shot={establishing}
      tier={tier}
      view={view}
      lighting={nightLighting}
      moment={nightSky}
    >
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={props.collegeCode}
        highlightGateId={chapter.id === "route" ? night.gateId : undefined}
        screenMessage={props.screenMessage}
      />
      <ProcessionCrowd plan={plan} stride={tier === "lite" ? processionLook.liteStride : 1} />
      <FlagBearers plan={plan} />
      <YouInProcession plan={plan} />
      <StageMoment
        plan={plan}
        stage={data.seating.stage}
        paceSeconds={data.procession.paceSecondsPerGraduate}
      />
      {seat && !sitting && pillarChapters.has(chapter.id) && (
        <LightPillar position={[seat.x, seat.z]} />
      )}
      {pillarChapters.has(chapter.id) && <ZoneGlow outlines={night.zone} />}
      {chapter.id === "route" && <GoldRoute points={night.route} />}
      <RideAlongCamera plan={plan} shot={chapter.shot} />
      <PanelShift />
      <AutoOrbit enabled={chapter.orbit && !sitting} restartKey={chapter.id} />
    </WorldCanvas>
  );
}
