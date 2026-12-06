// Campus scene for the parking, buses, gate and after stations: lots, bus lines and exit.
// Features 16, 18, 20 to 24. Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationSceneProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { Campus } from "./Campus";

export function CampusScene({ profile, tier }: StationSceneProps) {
  const data = getJourneyData();
  if (tier === "flat") return <p>خريطة الحرم الجامعي ثنائية الأبعاد قيد الإعداد.</p>;
  return (
    <WorldCanvas shot={getCameraShot(data, "campus")} tier={tier}>
      <Campus data={data} />
      <Stadium data={data} highlightCollegeCode={profile.collegeCode} />
    </WorldCanvas>
  );
}
