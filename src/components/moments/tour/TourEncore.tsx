// The end of the judge tour: the shows that play only on a tap, gathered in one dark box so a
// judge can try each right after the tour, as the graduate the tour followed. The opening
// show, your night in a minute, look around from your seat, and the graduation pass.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
"use client";

import { OpeningShowButton } from "@/components/chapters/OpeningShowButton";
import { GraduationPassButton } from "@/components/share/GraduationPassButton";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { NightFilmButton } from "../night-film/NightFilmButton";
import { SeatLookButton } from "../seat-look/SeatLookButton";

export function TourEncore() {
  const profile = useJourneyStore((state) => state.profile);
  if (!profile) return null;
  const data = getJourneyData();
  const graduate = findGraduate(data, profile);
  const seat = seatForProfile(data.seating.blocks, profile, graduate);

  return (
    <section
      aria-labelledby="tour-encore-title"
      className="flex flex-col gap-2 rounded-2xl border border-line bg-page-deep p-3 text-ink"
    >
      <h3 id="tour-encore-title" className="text-sm font-bold">
        جرّب العروض بنفسك
      </h3>
      <div className="grid grid-cols-2 gap-2">
        <OpeningShowButton />
        <NightFilmButton />
      </div>
      <div className="flex flex-wrap items-center gap-2 *:grow">
        {seat && <SeatLookButton seat={seat} />}
        <GraduationPassButton profile={profile} graduate={graduate} />
      </div>
    </section>
  );
}
