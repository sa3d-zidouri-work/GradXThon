// Gate station: where you gather, the walk to your gate (how far and how long), a compass
// that points to the gate, and when your family should arrive. Features 18, 32, 49 (view).
// Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { pathLength } from "@/three/campus/ground-geometry";
import { walkingMetersPerSecond } from "@/three/campus/exit-simulation";
import { arabicMinutes } from "./arabic-minutes";
import { FamilyArrival } from "./FamilyArrival";
import { PlaceCompass } from "./PlaceCompass";
import { findYourPlan } from "./your-plan";

export function GatePanel({ profile, graduate }: StationPanelProps) {
  const data = getJourneyData();
  const { arrival } = findYourPlan(data, profile, graduate);
  const building = data.campus.buildings.find((each) => each.id === arrival?.gatheringBuildingId);
  const gate = data.seating.gates.find((each) => each.id === arrival?.gateId);
  const gateName = data.meta.gates.find((each) => each.id === arrival?.gateId)?.name;
  const meters = arrival ? Math.round(pathLength(arrival.walkPath)) : 0;
  const minutes = Math.max(1, Math.round(meters / walkingMetersPerSecond / 60));

  return (
    <div className="flex flex-col gap-3">
      {arrival && building && gateName && (
        <section
          aria-label="طريقك إلى البوابة"
          className="flex flex-col gap-2 rounded-lg border border-line p-3"
        >
          <h3 className="font-bold">طريقك إلى البوابة</h3>
          <p>
            تجمّع في <b>{building.name}</b>، ثم امشِ مع مجموعتك إلى <b>{gateName}</b>
            {meters > 0 && ` (${meters} م، ومدة المشي ${arabicMinutes(minutes)} تقريبًا)`}. المسار
            مضاء بالأخضر على الخريطة.
          </p>
          {gate && <PlaceCompass target={gate.position} name={gateName} />}
        </section>
      )}
      <FamilyArrival profile={profile} />
    </div>
  );
}
