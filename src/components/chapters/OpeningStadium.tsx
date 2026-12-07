// The live 3D stadium under the opening clip, framed by the same camera shot the clip ends
// on, so the film can fade straight into the real scene. With no clip yet, the camera flies
// in from high above as the stand-in. Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import type { DeviceTier, Vec3 } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { useJourneyStore } from "@/state/journey-store";
import { CameraPushIn } from "@/three/objects/stage-motion";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";

/** The camera shot in data/camera-shots.json that the opening clip must end on. */
const openingShotId = "overview";

interface OpeningStadiumProps {
  tier: Exclude<DeviceTier, "flat">;
  /** Seconds of fly-in when there is no clip; null when a clip plays on top. */
  flyInSeconds: number | null;
  /** Holds the last frame while the opening fades out, so the fade stays smooth. */
  isPaused: boolean;
}

/** Where the fly-in starts: further out and higher than the shot, on the same line of sight. */
function farAbove([x, y, z]: Vec3): Vec3 {
  return [x * 2.2, y * 2.8, z * 2.2];
}

export function OpeningStadium({ tier, flyInSeconds, isPaused }: OpeningStadiumProps) {
  const data = getJourneyData();
  const shot = getCameraShot(data, openingShotId);
  const collegeCode = useJourneyStore((state) => state.profile?.collegeCode);

  return (
    <WorldCanvas shot={shot} tier={tier} isPaused={isPaused}>
      <Stadium data={data} highlightCollegeCode={collegeCode} />
      {flyInSeconds !== null && (
        <CameraPushIn
          from={farAbove(shot.position)}
          to={shot.position}
          target={shot.target}
          seconds={flyInSeconds}
        />
      )}
    </WorldCanvas>
  );
}
