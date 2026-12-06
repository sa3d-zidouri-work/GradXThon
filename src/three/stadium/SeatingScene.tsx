// Seating station scene: the stadium at ceremony night with the graduate's college glowing
// and their gate lit. Features 11, 12, 13 (and 9 as the flat fallback).
// Owner: stream 5 (3D stadium and world).
"use client";

import type { StationSceneProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { gateIdFor } from "./gate-lookup";
import { Stadium } from "./Stadium";
import { Surroundings } from "./Surroundings";

export function SeatingScene({ profile, graduate, tier }: StationSceneProps) {
  const data = getJourneyData();
  if (tier === "flat") return <p>خريطة الجلوس ثنائية الأبعاد قيد الإعداد.</p>;
  return (
    <WorldCanvas shot={getCameraShot(data, "seating")} tier={tier}>
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={profile.collegeCode}
        highlightGateId={gateIdFor(data.meta.gates, graduate?.stadiumGate)}
      />
    </WorldCanvas>
  );
}
