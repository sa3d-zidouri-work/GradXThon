// Ceremony night on phones without 3D: the seat map for the stadium chapters and the moving
// procession map for the march, under the same chapters and panel.
// Owner: stream 3 (app shell and cards).
"use client";

import type { Graduate, Profile } from "@/contracts/domain";
import { ProcessionMap2D } from "@/components/procession/ProcessionMap2D";
import { FlatSeating } from "@/components/stadium/FlatSeating";
import { getJourneyData } from "@/data";
import type { ProcessionPlan } from "@/three/procession/procession-plan";
import type { ChapterId } from "./ceremony-chapters";

interface FlatNightProps {
  chapter: ChapterId;
  plan: ProcessionPlan;
  profile: Profile;
  graduate: Graduate | null;
}

export function FlatNight({ chapter, plan, profile, graduate }: FlatNightProps) {
  const data = getJourneyData();
  const isMarch = chapter === "march" || chapter === "moment";
  return (
    <div className="h-full overflow-y-auto bg-page px-4 pb-[60dvh] pt-32 text-ink">
      {isMarch ? (
        <ProcessionMap2D plan={plan} seating={data.seating} />
      ) : (
        <FlatSeating data={data} profile={profile} graduate={graduate} />
      )}
    </div>
  );
}
