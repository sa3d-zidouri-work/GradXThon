// Seating station scene: the stadium with the graduate's college glowing.
// Features 11, 12, 13 (and 9 as the flat fallback). Owner: stream 5 (3D stadium and world).
"use client";

import type { StationSceneProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { Stadium } from "./Stadium";

export function SeatingScene({ profile, tier }: StationSceneProps) {
  const data = getJourneyData();
  if (tier === "flat") return <p>خريطة الجلوس ثنائية الأبعاد قيد الإعداد.</p>;
  return (
    <WorldCanvas shot={getCameraShot(data, "seating")} tier={tier}>
      <Stadium data={data} highlightCollegeCode={profile.collegeCode} />
    </WorldCanvas>
  );
}
