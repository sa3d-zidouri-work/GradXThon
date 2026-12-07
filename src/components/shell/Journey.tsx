// The journey screen. Phones show one thing at a time: today's station page when the journey
// opens, or the journey home (greeting, progress, today's card, every station as a numbered
// list). Wide screens keep the list beside the open station. A labeled bar opens maps, family
// sharing and the helper.
// Features 2 to 7 and 28 (layout). Owner: stream 3 (app shell and cards).
"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
import type { Profile } from "@/contracts/domain";
import { BlueprintHero } from "@/components/blueprint/BlueprintHero";
import { StationCard } from "@/components/cards/StationCard";
import { useStationChanges } from "@/components/cards/use-station-changes";
import { HelperButton } from "@/components/helper/HelperButton";
import { LiveBanner } from "@/components/helper/LiveBanner";
import { ShakeToToss } from "@/components/moments/ShakeToToss";
import { JourneyProgress } from "@/components/progress/JourneyProgress";
import { FamilySheet } from "@/components/share/FamilySheet";
import { getJourneyData } from "@/data";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { findCollege, findGraduate, getStationViews } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { AppNav } from "./AppNav";
import { CompletionCelebration } from "./CompletionCelebration";
import { HomeHeader } from "./HomeHeader";
import { MapsSheet } from "./MapsSheet";
import { displayName } from "./shell-text";
import { StationCarousel } from "./StationCarousel";
import { StationList } from "./StationList";
import { describeStation } from "./station-status";
import { stationViewId } from "./station-view";
import { StationTopBar } from "./StationTopBar";
import { TimeMachine } from "./TimeMachine";
import { TimeMachineBanner } from "./TimeMachineBanner";
import { TodayCard } from "./TodayCard";

export function Journey({ profile, now }: { profile: Profile; now: number }) {
  const data = useJourneyData();
  const { meta } = data;
  const journey = useJourneyStore();
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);
  const t = useT();
  const language = useLanguage();

  // The journey opens on today's station (organizers' brief); "My journey" goes back to the list.
  useEffect(() => {
    useJourneyStore.setState({ selectedStationId: null, stationOpen: true });
  }, []);
  // "Updated" badges compare the Arabic source, so switching language never counts as a change.
  const { changesByStation, markSeen } = useStationChanges(getJourneyData().stations);

  const stations = getStationViews(data, profile, now, language);
  const today = stations.find((candidate) => candidate.isToday) ?? stations[0];
  const station = stations.find((candidate) => candidate.id === journey.selectedStationId) ?? today;
  const next = stations.find((candidate) => candidate.order === station.order + 1) ?? null;
  const college = findCollege(data, profile.collegeCode);
  const personName = displayName(profile, meta.batch, language);
  const isCompleted = journey.completedIds.includes(station.id);
  const collegeColor = { "--college": college?.color } as CSSProperties;
  const graduate = findGraduate(data, profile);
  const openStation = (stationId: string) => {
    journey.selectStation(stationId);
    window.scrollTo({ top: 0 });
  };

  return (
    <div style={collegeColor} className="min-h-dvh pb-24 lg:pb-10">
      <TimeMachineBanner now={now} timeZone={meta.timeZone} />
      <LiveBanner now={now} />
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:grid lg:grid-cols-[minmax(340px,400px)_minmax(0,1fr)] lg:gap-8 lg:pt-8">
        <h1 className="sr-only">{t("shell.journeyHeading", { name: personName })}</h1>
        <aside
          className={`${journey.stationOpen ? "hidden" : "flex"} min-w-0 flex-col gap-5 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto lg:pb-4`}
        >
          <HomeHeader
            profile={profile}
            personName={personName}
            college={college}
            batch={meta.batch}
            stations={stations}
            completedIds={journey.completedIds}
            timeZone={meta.timeZone}
            onSelectStation={openStation}
            ceremonyStartsAt={meta.ceremonyStartsAt}
            now={now}
            timeMachineOpen={timeMachineOpen}
            onToggleTimeMachine={() => setTimeMachineOpen(!timeMachineOpen)}
          />
          {timeMachineOpen && (
            <TimeMachine
              now={now}
              onJump={() => {
                // Show the station of the day the graduate jumped to.
                setTimeMachineOpen(false);
                useJourneyStore.setState({ selectedStationId: null, stationOpen: true });
              }}
            />
          )}
          <div className="lg:hidden">
            <TodayCard station={today} now={now} onOpen={() => openStation(today.id)} />
          </div>
          <StationList
            stations={stations}
            selectedId={station.id}
            completedIds={journey.completedIds}
            timeZone={meta.timeZone}
            onSelect={openStation}
          />
          <div className="hidden lg:block">
            <AppNav />
          </div>
        </aside>

        <section
          id={stationViewId}
          aria-label={station.title}
          className={`${journey.stationOpen ? "flex" : "hidden"} min-w-0 flex-col gap-4 lg:flex`}
        >
          <StationTopBar
            order={station.order}
            total={stations.length}
            onBack={() => {
              journey.closeStation();
              window.scrollTo({ top: 0 });
            }}
          />
          <JourneyProgress
            stations={stations}
            completedIds={journey.completedIds}
            currentId={station.id}
            now={now}
            timeZone={meta.timeZone}
            surface="page"
            onSelect={openStation}
          />
          <BlueprintHero
            station={station}
            stationCount={stations.length}
            profile={profile}
            graduate={graduate}
          />
          <StationCarousel stations={stations} station={station} onSelect={journey.selectStation}>
            <StationCard
              station={station}
              stationCount={stations.length}
              statusLabel={describeStation(station, isCompleted, meta.timeZone, language).label}
              profile={profile}
              graduate={graduate}
              college={college}
              personName={personName}
              now={now}
              timeZone={meta.timeZone}
              changes={changesByStation.get(station.id) ?? []}
              onChangesSeen={() => markSeen(station.id)}
              isCompleted={isCompleted}
              nextTitle={next?.title ?? null}
              onComplete={() => journey.completeStation(station.id)}
            />
          </StationCarousel>
          <ShakeToToss />
        </section>
      </main>

      <div className="lg:hidden">
        <AppNav />
      </div>
      <CompletionCelebration completedIds={journey.completedIds} now={now} />
      <AnimatePresence>
        {journey.sheet === "maps" && <MapsSheet key="maps" stations={stations} />}
        {journey.sheet === "family" && <FamilySheet key="family" />}
      </AnimatePresence>
      <HelperButton />
    </div>
  );
}
