// The journey screen: who you are, the countdown, the station track, the open station card
// and the time machine. Features 2 to 7. Owner: stream 3 (app shell and cards).
"use client";

import type { Profile } from "@/contracts/domain";
import { StationCard } from "@/components/cards/StationCard";
import { ChapterPlayer } from "@/components/chapters/ChapterPlayer";
import { HelperButton } from "@/components/helper/HelperButton";
import { LiveBanner } from "@/components/helper/LiveBanner";
import { Celebration } from "@/components/moments/Celebration";
import { ShareMenu } from "@/components/share/ShareMenu";
import { getJourneyData } from "@/data";
import { findCollege, findGraduate, getCountdown, getStationViews } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { StationTrack } from "./StationTrack";
import { TimeMachine } from "./TimeMachine";

export function Journey({ profile, now }: { profile: Profile; now: number }) {
  const data = getJourneyData();
  const selectedStationId = useJourneyStore((state) => state.selectedStationId);
  const setProfile = useJourneyStore((state) => state.setProfile);
  const stations = getStationViews(data, profile, now);
  const station =
    stations.find((candidate) => candidate.id === selectedStationId) ??
    stations.find((candidate) => candidate.isToday) ??
    stations[0];
  const college = findCollege(data, profile.collegeCode);
  const countdown = getCountdown(data.meta.ceremonyStartsAt, now);
  const dayOf = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { dateStyle: "short" });
  const isCeremonyDay = dayOf(now) === dayOf(data.meta.ceremonyStartsAt);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <LiveBanner now={now} />
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-lg font-bold">{profile.name ?? "خريج الدفعة " + data.meta.batch}</p>
          <p className="text-text-quiet">{college?.name}</p>
        </div>
        <p aria-label="العد التنازلي للحفل">
          {countdown.isOver
            ? "بدأ الحفل"
            : `${countdown.days} يوم ${countdown.hours} ساعة ${countdown.minutes} دقيقة على الحفل`}
        </p>
      </header>
      <StationTrack stations={stations} selectedId={station.id} />
      <ChapterPlayer stationId={station.id} />
      <StationCard
        station={station}
        profile={profile}
        graduate={findGraduate(data, profile)}
        now={now}
        timeZone={data.meta.timeZone}
      />
      <Celebration stationId={station.id} isCeremonyDay={isCeremonyDay} />
      <TimeMachine now={now} />
      <ShareMenu />
      <HelperButton />
      <button
        className="self-start text-sm text-text-quiet underline"
        onClick={() => setProfile(null)}
      >
        تغيير بياناتي
      </button>
    </main>
  );
}
