// Procession station panel: your place in the line and the times you leave your seat to line
// up, pass the stage and walk out of the exit gate. The organizers hand out no certificates at
// the ceremony; the procession is the graduate's moment, so the family knows when to film.
// Times come from the engine's line-up, the walking from the procession timeline.
// Features 10 and 14 (view). Owner: stream 6 (procession and figures).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { getJourneyData } from "@/data";
import { getCollegeMoment, getProcessionLineUp, getYourMoment } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { yourWalker } from "@/three/procession/procession-actions";
import { getProcessionPlan } from "@/three/procession/procession-plan";
import { processionTexts as texts } from "./procession-texts";

const count = (value: number) => value.toLocaleString("ar-SA-u-nu-latn");

export function ProcessionPanel({ profile, graduate }: StationPanelProps) {
  const data = getJourneyData();
  const exactMoment = getYourMoment(data, graduate);
  const moment = exactMoment ?? getCollegeMoment(data, profile);
  const lineUp = getProcessionLineUp(data);
  const place = moment ? lineUp[moment.positionInLine] : undefined;
  if (!moment || !place) return <p className="text-ink-quiet">{texts.noPlace}</p>;

  const group = data.procession.groups.find((candidate) => candidate.id === place.groupId);
  const collegesInGroup = [
    ...new Set(lineUp.filter((p) => p.groupId === place.groupId).map((p) => p.collegeCode)),
  ];
  const plan = getProcessionPlan(data, profile, graduate);
  const walker = yourWalker(plan);
  const clockTime = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { hour: "numeric", minute: "2-digit" });
  const steps = [
    { label: texts.leaveSeat, at: walker && plan.timeline.leavesSeatAt(walker) },
    { label: texts.passStage, at: moment.startsAt },
    { label: texts.throughExitGate, at: walker && plan.timeline.throughExitGateAt(walker) },
  ];

  return (
    <section
      aria-labelledby="procession-place"
      className="flex flex-col gap-2 rounded-lg border border-line p-3"
    >
      <h3 id="procession-place" className="font-bold">
        {texts.panelTitle}
      </h3>
      <p>
        {group?.name} ·{" "}
        {texts.collegeTurn(collegesInGroup.indexOf(place.collegeCode) + 1, collegesInGroup.length)}
      </p>
      {exactMoment && (
        <p>{texts.placeInLine(count(moment.positionInLine + 1), count(lineUp.length))}</p>
      )}
      <ol className="grid grid-cols-3 gap-2 text-center">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className={`rounded border border-line p-2 ${index === 1 ? "border-brand text-brand" : ""}`}
          >
            <span className="block text-sm">{step.label}</span>
            <strong className="tabular-nums">{step.at ? clockTime(step.at) : "—"}</strong>
          </li>
        ))}
      </ol>
      {!exactMoment && <p className="text-sm text-ink-quiet">{texts.approximatePlace}</p>}
      {moment.isEstimate && <p className="text-sm text-ink-quiet">{texts.estimateNote}</p>}
      <p className="text-sm">{texts.familyTip}</p>
    </section>
  );
}
