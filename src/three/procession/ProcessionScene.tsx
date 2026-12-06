// Certificate station scene: the procession on the track toward the stage.
// Features 10 and 15. Owner: stream 6 (procession and figures).
// PLACEHOLDER: figures standing at the route points of data/procession.json.
"use client";

import type { StationSceneProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { Stadium } from "@/three/stadium/Stadium";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";

export function ProcessionScene({ profile, tier }: StationSceneProps) {
  const data = getJourneyData();
  if (tier === "flat") return <p>محاكاة المسيرة متاحة على الأجهزة الداعمة للعرض ثلاثي الأبعاد.</p>;
  return (
    <WorldCanvas shot={getCameraShot(data, "certificate")} tier={tier}>
      <Stadium data={data} highlightCollegeCode={profile.collegeCode} />
      {data.procession.route.map(([x, z], index) => (
        <GownedFigure key={index} position={[x, 0, z]} highlighted={index === 0} />
      ))}
    </WorldCanvas>
  );
}
