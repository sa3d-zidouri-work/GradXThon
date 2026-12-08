// Gate station: where you gather, the walk to your gate (how far and how long), a compass
// that points to the gate, and when your family should arrive, in Arabic and English.
// Features 18, 32, 49 (view).
// Owner: stream 7 (campus, buses and exit).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { pathLength } from "@/three/campus/ground-points";
import { walkingMetersPerSecond } from "@/three/campus/exit-simulation";
import { BoldText } from "./BoldText";
import { FamilyArrival } from "./FamilyArrival";
import { minutesText } from "./minutes-text";
import { PlaceCompass } from "./PlaceCompass";
import { findYourPlan } from "./your-plan";

export function GatePanel({ profile, graduate }: StationPanelProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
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
          aria-label={t("exit.yourWayToGate")}
          className="flex flex-col gap-2 rounded-lg border border-line p-3"
        >
          <h3 className="font-bold">{t("exit.yourWayToGate")}</h3>
          <p>
            <BoldText
              text={t("exit.gatherAndWalk", {
                building: building.name,
                gate: gateName,
                distance:
                  meters > 0
                    ? t("exit.walkDistance", { meters, minutes: minutesText(language, minutes) })
                    : "",
              })}
            />
          </p>
          {gate && <PlaceCompass target={gate.position} name={gateName} />}
        </section>
      )}
      <FamilyArrival profile={profile} />
    </div>
  );
}
