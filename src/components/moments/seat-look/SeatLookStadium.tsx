// The 3D picture of "look around from your seat": the stadium on ceremony night with the
// graduate's college glowing, their name on the big screens, the class seated around them,
// and the camera in their chair, or in whichever chair or stand they tapped (the graduate
// who sat there makes room). Loaded only when the look opens.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import type { RefObject } from "react";
import type { Vector3 } from "three";
import type { Graduate, Profile } from "@/contracts/domain";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { getProcessionPlan } from "@/three/procession/procession-plan";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { Stadium } from "@/three/stadium/Stadium";
import { Surroundings } from "@/three/stadium/Surroundings";
import { yourMomentMessage } from "@/three/stadium/your-moment-screens";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { ceremonyNight } from "@/three/world/world-settings";
import type { GazeState } from "./seat-gaze";
import { SeatedClass } from "./SeatedClass";
import { SeatGazeCamera } from "./SeatGazeCamera";

interface SeatLookStadiumProps {
  profile: Profile;
  graduate: Graduate | null;
  tier: Exclude<DeviceTier, "flat">;
  /** Your own chair's view, where the look opens. */
  shot: CameraShot;
  /** Where the eye is now: your chair or the one picked since. */
  eye: CameraShot["position"];
  gaze: RefObject<GazeState>;
  onSeatTap: (seat: SeatSpot) => void;
  onStandTap: (point: Vector3) => void;
}

export function SeatLookStadium(props: SeatLookStadiumProps) {
  const { profile, graduate, tier, shot, eye, gaze, onSeatTap, onStandTap } = props;
  const data = useJourneyData();
  const language = useLanguage();
  const name = profile.name ?? graduate?.name;
  const college = data.colleges.find((each) => each.code === profile.collegeCode);
  const plan = getProcessionPlan(data, profile, graduate);
  return (
    <WorldCanvas shot={shot} view={shot} tier={tier} lighting={ceremonyNight} coversPage>
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={profile.collegeCode}
        screenMessage={name ? yourMomentMessage(name, college?.name, language) : undefined}
        onSeatTap={onSeatTap}
        onStandTap={onStandTap}
      />
      <SeatedClass plan={plan} stride={tier === "full" ? 1 : 3} eye={eye} />
      <SeatGazeCamera eye={eye} gaze={gaze} />
    </WorldCanvas>
  );
}
