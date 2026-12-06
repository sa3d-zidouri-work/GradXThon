// One station card: when it is, what to do now, what is yours, what to bring, the next
// appointment and one clear action, plus the station's own panels and 3D scene from the slot
// registry. Requirement: each station shows do now, bring, next appointment. Features 4 and 7.
// Owner: stream 3 (app shell and cards).
"use client";

import type { College, Graduate, Profile } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import { getStationExtras } from "@/registry/station-extras";
import { useDeviceTier } from "@/three/world/device-tier";
import { BringChecklist } from "./BringChecklist";
import { CardActions } from "./CardActions";
import { CardHeader } from "./CardHeader";
import { CardTiming } from "./CardTiming";
import { DetailTiles } from "./DetailTiles";
import { GuestInfo } from "./GuestInfo";
import { PersonalFacts } from "./PersonalFacts";
import { personalFacts } from "./personal-facts";
import { stationSpeechText } from "./read-aloud";
import { RulesList } from "./RulesList";
import { StepsList } from "./StepsList";

interface StationCardProps {
  station: StationView;
  stationCount: number;
  profile: Profile;
  graduate: Graduate | null;
  college: College | null;
  personName: string;
  now: number;
  timeZone: string;
  changes: DataChange[];
  onChangesSeen: () => void;
}

export function StationCard(props: StationCardProps) {
  const { station, profile, graduate, now, timeZone } = props;
  const tier = useDeviceTier();
  const { panels, scene: Scene } = getStationExtras(station.id);

  return (
    <article
      aria-labelledby={`station-${station.id}`}
      className="relative overflow-hidden rounded-[2rem] border border-line bg-night-raised shadow-2xl shadow-black/30"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-college" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--college)_22%,transparent),transparent_70%)] easy-read:hidden"
      />
      <div className="relative flex stagger-rise flex-col gap-6 p-5 sm:p-7">
        <CardHeader
          station={station}
          stationCount={props.stationCount}
          personName={props.personName}
          college={props.college}
          speechText={stationSpeechText(station, timeZone)}
          timeZone={timeZone}
          changes={props.changes}
          onChangesSeen={props.onChangesSeen}
        />
        <p className="text-lg leading-relaxed">{station.summary}</p>
        <CardTiming station={station} now={now} timeZone={timeZone} />
        <StepsList steps={station.steps} />
        <PersonalFacts facts={personalFacts(station.id, graduate, timeZone)} />

        {panels.map((Panel, index) => (
          <Panel key={index} station={station} profile={profile} graduate={graduate} now={now} />
        ))}
        {Scene && (
          <div
            className="h-80 overflow-hidden rounded-2xl border border-line sm:h-96 lg:h-[28rem]"
            onPointerDown={(event) => event.stopPropagation()}
          >
            <Scene station={station} profile={profile} graduate={graduate} tier={tier} now={now} />
          </div>
        )}

        <DetailTiles details={station.details} location={station.location} />
        <GuestInfo guests={station.guests} />
        <BringChecklist stationId={station.id} items={station.bring} />
        <RulesList rules={station.rules} note={station.note} />
        <CardActions links={station.links} />
        <p className="text-xs text-text-quiet/80">المصدر: {station.source}</p>
      </div>
    </article>
  );
}
