// One station page, walked in numbered steps: (1) what to do, with the one clear action,
// (2) when and where, with what is yours, (3) the station's map or 3D step when it has one,
// (4) what to prepare, then "I've finished this station". Requirement: each station shows do
// now, bring and next appointment, step by step. Features 4 and 7.
// Owner: stream 3 (app shell and cards).
"use client";

import type { CSSProperties, ReactNode } from "react";
import type { College, Graduate, Profile } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import type { MessageKey } from "@/i18n/messages";
import { useLanguage, useT } from "@/i18n/use-t";
import { getStationExtras } from "@/registry/station-extras";
import { useDeviceTier } from "@/three/world/device-tier";
import { BringChecklist } from "./BringChecklist";
import { CardActions } from "./CardActions";
import { CardHeader } from "./CardHeader";
import { CardTiming } from "./CardTiming";
import { DetailTiles } from "./DetailTiles";
import { FinishStation } from "./FinishStation";
import { GuestInfo } from "./GuestInfo";
import { PersonalFacts } from "./PersonalFacts";
import { personalFacts } from "./personal-facts";
import { stationSpeechText } from "./read-aloud";
import { RulesList } from "./RulesList";
import { SectionNav } from "./SectionNav";
import { StationSection } from "./StationSection";
import { sectionAnchor, stationSections, type StationSectionId } from "./station-sections";
import { StepsList } from "./StepsList";

interface StationCardProps {
  station: StationView;
  stationCount: number;
  statusLabel: string;
  profile: Profile;
  graduate: Graduate | null;
  college: College | null;
  personName: string;
  now: number;
  timeZone: string;
  changes: DataChange[];
  onChangesSeen: () => void;
  isCompleted: boolean;
  nextTitle: string | null;
  onComplete: () => void;
}

export function StationCard(props: StationCardProps) {
  const { station, profile, graduate, now, timeZone } = props;
  const tier = useDeviceTier();
  const t = useT();
  const language = useLanguage();
  const extras = getStationExtras(station.id);
  // The registry names its map step by a registry message key.
  const seeTitle = extras.title && t(extras.title as MessageKey);
  const sections = stationSections(station, seeTitle, language);
  const Scene = extras.scene;

  const content: Record<StationSectionId, ReactNode> = {
    todo: (
      <>
        <p className="text-lg leading-relaxed">{station.summary}</p>
        <StepsList steps={station.steps} />
        <CardActions links={station.links} />
      </>
    ),
    when: (
      <>
        <CardTiming station={station} now={now} timeZone={timeZone} />
        <PersonalFacts facts={personalFacts(station.id, graduate, timeZone, language)} />
        <DetailTiles details={station.details} location={station.location} />
        <GuestInfo guests={station.guests} />
      </>
    ),
    see: (
      <>
        {extras.panels.map((Panel, index) => (
          <Panel key={index} station={station} profile={profile} graduate={graduate} now={now} />
        ))}
        {Scene && (
          <div
            className="h-[min(62vh,28rem)] overflow-hidden rounded-2xl border border-line bg-[#0b1020] lg:h-[28rem]"
            onPointerDown={(event) => event.stopPropagation()}
          >
            <Scene station={station} profile={profile} graduate={graduate} tier={tier} now={now} />
          </div>
        )}
      </>
    ),
    prepare: (
      <>
        <BringChecklist stationId={station.id} items={station.bring} />
        <RulesList rules={station.rules} note={station.note} />
      </>
    ),
  };

  return (
    <article aria-labelledby={`station-${station.id}`} className="flex flex-col gap-4">
      <div data-r>
        <CardHeader
          station={station}
          stationCount={props.stationCount}
          statusLabel={props.statusLabel}
          personName={props.personName}
          college={props.college}
          speechText={stationSpeechText(station, timeZone, language)}
          timeZone={timeZone}
          changes={props.changes}
          onChangesSeen={props.onChangesSeen}
        />
      </div>
      <SectionNav stationId={station.id} sections={sections} />
      {sections.map((section, index) => (
        <StationSection
          key={section.id}
          anchor={sectionAnchor(station.id, section.id)}
          number={index + 1}
          title={section.title}
          revealOrder={index + 1}
        >
          {content[section.id]}
        </StationSection>
      ))}
      <div data-r style={{ "--r": sections.length + 1 } as CSSProperties}>
        <FinishStation
          stationOrder={station.order}
          isCompleted={props.isCompleted}
          nextTitle={props.nextTitle}
          onComplete={props.onComplete}
        />
      </div>
      <p className="text-xs text-ink-quiet">{t("cards.source", { source: station.source })}</p>
    </article>
  );
}
