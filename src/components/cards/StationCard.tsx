// One station card: when it is, what to do now, what is yours, what to bring, the next
// appointment and one clear action, plus the station's own banner, panels and 3D scene from the slot
// registry, and the station's snapshot to take and share at the end. Requirement: each station shows do now, bring, next appointment. Its parts rise
// into view as you scroll, the 3D scene opens like a shutter and the header moves in depth.
// Features 4 and 7. Owner: stream 3 (app shell and cards).
"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import type { College, Graduate, Profile } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import { useLanguage } from "@/i18n/use-t";
import { StationSnapshot } from "@/components/station-photos/StationSnapshot";
import { getStationExtras } from "@/registry/station-extras";
import { useDeviceTier } from "@/three/world/device-tier";
import { BringChecklist } from "./BringChecklist";
import { CardActions } from "./CardActions";
import { CardHeader } from "./CardHeader";
import { CardTiming } from "./CardTiming";
import { DetailTiles } from "./DetailTiles";
import { GuestInfo } from "./GuestInfo";
import { PersonalFacts } from "./PersonalFacts";
import { Reveal } from "./Reveal";
import { personalFacts } from "./personal-facts";
import { stationSpeechText } from "./read-aloud";
import { RulesList } from "./RulesList";
import { StepsList } from "./StepsList";
import { useCardParallax } from "./use-card-parallax";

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
  const language = useLanguage();
  const { panels, scene: Scene, banner: Banner } = getStationExtras(station.id);
  const card = useRef<HTMLElement>(null);
  const depth = useCardParallax(card);

  return (
    <article
      ref={card}
      aria-labelledby={`station-${station.id}`}
      className="relative overflow-hidden rounded-[2rem] border border-line bg-card shadow-2xl shadow-black/30"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-college" />
      <motion.div
        aria-hidden="true"
        style={{ y: depth.glowY }}
        className="pointer-events-none absolute inset-x-0 -top-10 h-64 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--college)_26%,transparent),transparent_70%)] easy-read:hidden"
      />
      <div className="relative flex flex-col gap-6 p-5 sm:p-7">
        <CardHeader
          station={station}
          stationCount={props.stationCount}
          personName={props.personName}
          college={props.college}
          speechText={stationSpeechText(station, timeZone, language)}
          timeZone={timeZone}
          changes={props.changes}
          onChangesSeen={props.onChangesSeen}
          hasObject={tier !== "flat"}
          objectY={depth.objectY}
        />
        {Banner && <Banner station={station} profile={profile} graduate={graduate} now={now} />}
        <Reveal>
          <p className="text-lg leading-relaxed">{station.summary}</p>
        </Reveal>
        <Reveal>
          <CardTiming station={station} now={now} timeZone={timeZone} />
        </Reveal>
        <Reveal>
          <StepsList steps={station.steps} />
        </Reveal>
        <Reveal>
          <PersonalFacts facts={personalFacts(station.id, graduate, timeZone, language)} />
        </Reveal>

        {panels.map((Panel, index) => (
          <Reveal key={index}>
            <Panel station={station} profile={profile} graduate={graduate} now={now} />
          </Reveal>
        ))}
        {Scene && (
          <Reveal look="iris">
            <div
              className="h-80 overflow-hidden rounded-2xl border border-line sm:h-96 lg:h-[28rem]"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <Scene
                station={station}
                profile={profile}
                graduate={graduate}
                tier={tier}
                now={now}
              />
            </div>
          </Reveal>
        )}

        <Reveal>
          <DetailTiles details={station.details} location={station.location} />
        </Reveal>
        <Reveal>
          <GuestInfo guests={station.guests} />
        </Reveal>
        <Reveal>
          <BringChecklist stationId={station.id} items={station.bring} />
        </Reveal>
        <Reveal>
          <RulesList rules={station.rules} note={station.note} />
        </Reveal>
        <CardActions links={station.links} />
        <Reveal>
          <StationSnapshot station={station} profile={profile} now={now} />
        </Reveal>
      </div>
    </article>
  );
}
