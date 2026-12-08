// The journey screen. Phones get one column: who you are, the running track with the
// countdown, the whole night alive and the two shows, then the station card. Desktops keep the
// track beside the card and the tools in the page's top corner; the column rises in on arrival. Opens on today's station. Choosing
// a station keeps its title clear of the prev/next bar, and the page ends with room for the
// bar and the floating buttons; the journey ends with the graduate's album of station
// snapshots. Stations and names come in the chosen language (Arabic or English).
// Features 2 to 7 and 28 (layout).
// Owner: stream 3 (app shell and cards).
"use client";

import { useReducedMotionConfig } from "motion/react";
import { useRef, useState, type CSSProperties } from "react";
import type { Profile } from "@/contracts/domain";
import { StationCard } from "@/components/cards/StationCard";
import { useStationChanges } from "@/components/cards/use-station-changes";
import { ChapterPlayer } from "@/components/chapters/ChapterPlayer";
import { OpeningShowButton } from "@/components/chapters/OpeningShowButton";
import { HelperButton } from "@/components/helper/HelperButton";
import { LiveBanner } from "@/components/helper/LiveBanner";
import { NightAliveButton } from "@/components/moments/night-alive/NightAliveButton";
import { NightFilmButton } from "@/components/moments/night-film/NightFilmButton";
import { Celebration } from "@/components/moments/Celebration";
import { ShakeToToss } from "@/components/moments/ShakeToToss";
import { ShareMenu } from "@/components/share/ShareMenu";
import { JourneyAlbum } from "@/components/station-photos/JourneyAlbum";
import { getJourneyData } from "@/data";
import { findCollege, findGraduate, getStationViews } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { CeremonyCountdown } from "./CeremonyCountdown";
import { JourneyHeader } from "./JourneyHeader";
import { JourneyTools } from "./JourneyTools";
import { RunningTrack } from "./RunningTrack";
import { displayName } from "./shell-text";
import { StationCarousel } from "./StationCarousel";
import { revealCardHeader } from "./card-header-reveal";
import { bringStationIntoView, isOneColumn, stationViewId } from "./station-view";
import { TimeMachine } from "./TimeMachine";
import { tourDockId } from "@/components/moments/tour/tour-page";
import { TimeMachineBanner } from "./TimeMachineBanner";
import { TodayCaption } from "./TodayCaption";
import { useSideColumnFit } from "./use-side-column-fit";

export function Journey({ profile, now }: { profile: Profile; now: number }) {
  const data = useJourneyData();
  const language = useLanguage();
  const { meta } = data;
  const selectedStationId = useJourneyStore((state) => state.selectedStationId);
  const selectStation = useJourneyStore((state) => state.selectStation);
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);
  // Changes are found in the Arabic source, so switching language never marks a station new.
  const { changesByStation, markSeen } = useStationChanges(getJourneyData().stations);
  const isCalm = useReducedMotionConfig() ?? false;
  const journeyEnd = useRef<HTMLDivElement>(null);
  const sideColumn = useSideColumnFit("[data-running-track]");

  const stations = getStationViews(data, profile, now, language);
  const today = stations.find((candidate) => candidate.isToday) ?? stations[0];
  const station = stations.find((candidate) => candidate.id === selectedStationId) ?? today;
  const college = findCollege(data, profile.collegeCode);
  const graduate = findGraduate(data, profile);
  const personName = displayName(profile, meta.batch, language);
  const dayOf = (moment: number) => formatInZone(moment, meta.timeZone, { dateStyle: "short" });
  const isCeremonyDay = dayOf(now) === dayOf(meta.ceremonyStartsAt);
  const collegeColor = { "--college": college?.color } as CSSProperties;

  // On a one-column screen the card sits below the time machine, so after a jump to a
  // station's day the machine folds away and the card comes into view.
  const showCardAfterJump = () => {
    if (!isOneColumn()) return;
    setTimeMachineOpen(false);
    bringStationIntoView();
  };

  const chooseStation = (stationId: string | null) => {
    selectStation(stationId);
    revealCardHeader(stationId ?? today.id, isCalm);
  };

  const showJourneyEnd = () =>
    journeyEnd.current?.scrollIntoView({ behavior: isCalm ? "instant" : "smooth", block: "start" });

  return (
    <div style={collegeColor} className="min-h-dvh">
      <TimeMachineBanner now={now} timeZone={meta.timeZone} />
      <LiveBanner now={now} />
      <div className="relative mx-auto grid max-w-6xl gap-5 px-4 pt-4 pb-[calc(9rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)] lg:gap-10 lg:pt-18">
        <JourneyTools
          timeMachineOpen={timeMachineOpen}
          onToggleTimeMachine={() => setTimeMachineOpen(!timeMachineOpen)}
          className="absolute end-6 top-4 hidden lg:flex"
        />
        <aside
          ref={sideColumn}
          className="flex min-w-0 stagger-rise flex-col gap-4 lg:sticky lg:top-14 lg:self-start"
        >
          <JourneyHeader
            profile={profile}
            personName={personName}
            college={college}
            timeMachineOpen={timeMachineOpen}
            onToggleTimeMachine={() => setTimeMachineOpen(!timeMachineOpen)}
          />
          {timeMachineOpen && <TimeMachine now={now} onJump={showCardAfterJump} />}
          <RunningTrack
            stations={stations}
            selectedId={station.id}
            updatedIds={new Set(changesByStation.keys())}
            onSelect={chooseStation}
          >
            <CeremonyCountdown
              startsAt={meta.ceremonyStartsAt}
              now={now}
              gender={profile.gender}
              batch={meta.batch}
            />
          </RunningTrack>
          <TodayCaption
            today={today}
            selectedId={station.id}
            onBackToToday={() => chooseStation(null)}
          />
          {/* The judge tour's bar docks here on wide screens; the shows step aside meanwhile. */}
          <div id={tourDockId} className="peer empty:hidden" />
          <div className="flex flex-col gap-4 lg:peer-[:not(:empty)]:hidden">
            <NightAliveButton />
            <div className="flex gap-2 *:flex-1 *:basis-0">
              <OpeningShowButton />
              <NightFilmButton />
            </div>
          </div>
        </aside>

        <main id={stationViewId} className="flex min-w-0 scroll-mt-16 flex-col gap-4">
          <ChapterPlayer stationId={station.id} />
          <StationCarousel
            stations={stations}
            station={station}
            onSelect={selectStation}
            onFinish={showJourneyEnd}
          >
            <StationCard
              station={station}
              stationCount={stations.length}
              profile={profile}
              graduate={graduate}
              college={college}
              personName={personName}
              now={now}
              timeZone={meta.timeZone}
              changes={changesByStation.get(station.id) ?? []}
              onChangesSeen={() => markSeen(station.id)}
            />
          </StationCarousel>
          <Celebration stationId={station.id} isCeremonyDay={isCeremonyDay} />
          <ShakeToToss />
          <div ref={journeyEnd} className="flex scroll-mt-16 flex-col gap-4 empty:hidden">
            <JourneyAlbum stations={stations} now={now} />
            <ShareMenu />
          </div>
        </main>
      </div>
      <HelperButton />
    </div>
  );
}
