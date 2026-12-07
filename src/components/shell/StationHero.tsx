// What opens a station page: the flying campus map for stations that happen at a place, the
// door into ceremony night for the seat and the procession, and nothing for stations done
// online, so no page shows a picture it has no use for. The registry decides per station.
// Owner: stream 3 (app shell and cards).
"use client";

import { useMemo } from "react";
import type { Graduate, Profile } from "@/contracts/domain";
import type { StationView } from "@/contracts/engine";
import { BlueprintHero } from "@/components/blueprint/BlueprintHero";
import { ceremonyNight } from "@/components/ceremony/ceremony-chapters";
import { CeremonyPoster } from "@/components/ceremony/CeremonyPoster";
import { getJourneyData } from "@/data";
import { getStationExtras } from "@/registry/station-extras";

interface StationHeroProps {
  station: StationView;
  stationCount: number;
  profile: Profile;
  graduate: Graduate | null;
}

export function StationHero({ station, stationCount, profile, graduate }: StationHeroProps) {
  const hero = getStationExtras(station.id).hero;
  const steps = useNightSteps(profile, graduate, hero?.kind === "night" ? hero.chapter : null);
  if (!hero) return null;
  if (hero.kind === "map") {
    return (
      <BlueprintHero
        station={station}
        stationCount={stationCount}
        profile={profile}
        graduate={graduate}
      />
    );
  }
  return (
    <CeremonyPoster
      size="hero"
      chapter={hero.chapter}
      title={hero.title}
      line={hero.line}
      steps={steps}
    />
  );
}

/** The labels of the ceremony-night chapters from the one a station opens on. */
export function useNightSteps(profile: Profile, graduate: Graduate | null, from: string | null) {
  return useMemo(() => {
    const chapters = ceremonyNight(getJourneyData(), profile, graduate).chapters;
    const start = Math.max(
      0,
      chapters.findIndex((chapter) => chapter.id === from),
    );
    return chapters.slice(start).map((chapter) => chapter.label);
  }, [profile, graduate, from]);
}
