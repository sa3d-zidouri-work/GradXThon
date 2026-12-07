// The 3D picture of "look around from your seat": the stadium on ceremony night with the
// graduate's college glowing, their name on the big screens, the class seated around them,
// and the camera in their own chair. Loaded only when the look opens.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import type { RefObject } from "react";
import type { Graduate, Profile } from "@/contracts/domain";
import type { CameraShot, DeviceTier } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { getProcessionPlan } from "@/three/procession/procession-plan";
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
  shot: CameraShot;
  gaze: RefObject<GazeState>;
}

export function SeatLookStadium({ profile, graduate, tier, shot, gaze }: SeatLookStadiumProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const name = profile.name ?? graduate?.name;
  const college = data.colleges.find((each) => each.code === profile.collegeCode);
  const plan = getProcessionPlan(data, profile, graduate);
  return (
    <WorldCanvas shot={shot} view={shot} tier={tier} lighting={ceremonyNight}>
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={profile.collegeCode}
        screenMessage={name ? yourMomentMessage(name, college?.name, language) : undefined}
      />
      <SeatedClass plan={plan} stride={tier === "full" ? 1 : 3} eye={shot.position} />
      <SeatGazeCamera eye={shot.position} gaze={gaze} />
    </WorldCanvas>
  );
}
