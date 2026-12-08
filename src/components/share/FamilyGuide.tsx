// The family page's content, written for the family rather than the graduate: an invitation
// band with the countdown, the live companion for ceremony night, the family's own evening
// step by step, and the stadium as they will see it from the guest stands. In the chosen
// language; its sections arrive one after another, like the lines of a presentation slide.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import dynamic from "next/dynamic";
import type { Profile } from "@/contracts/domain";
import { findCollege, findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { FamilyCompanion } from "./FamilyCompanion";
import { getFamilyTurn } from "./family-companion";
import { FamilyHero } from "./FamilyHero";
import { FamilyNightPlan } from "./FamilyNightPlan";
import { useNightPreview } from "./use-night-preview";

const FamilyStadium = dynamic(
  () => import("./FamilyStadium").then((module) => module.FamilyStadium),
  { ssr: false },
);

export function FamilyGuide({ profile, now }: { profile: Profile; now: number }) {
  const data = useJourneyData();
  const t = useT();
  const graduate = findGraduate(data, profile);
  const college = findCollege(data, profile.collegeCode);
  const preview = useNightPreview(now, getFamilyTurn(data, profile, graduate)?.startsAt ?? null);
  /** The moment the whole page shows: the previewed night while the preview plays. */
  const time = preview.time;
  const isFemale = profile.gender === "female";
  const who =
    profile.name?.split(/\s+/)[0] ??
    t(isFemale ? "share.yourGraduateFemale" : "share.yourGraduateMale");
  const seat = graduate
    ? t("share.seatWithZone", {
        row: graduate.seat.row,
        number: graduate.seat.number,
        zone: graduate.seat.zone,
      })
    : "";

  return (
    <main className="mx-auto flex max-w-3xl stagger-rise flex-col gap-5 p-4 sm:p-6">
      <FamilyHero profile={profile} who={who} college={college} time={time} />

      <FamilyCompanion
        profile={profile}
        graduate={graduate}
        who={who}
        time={time}
        preview={preview}
        collegeColor={college?.color}
      />

      <FamilyNightPlan profile={profile} graduate={graduate} who={who} />

      <section
        aria-labelledby="family-view-title"
        className="flex flex-col gap-3 rounded-[2rem] border border-line bg-card p-5 sm:p-7"
      >
        <h2 id="family-view-title" className="text-xl font-bold">
          {t(isFemale ? "share.viewTitleFemale" : "share.viewTitleMale")}
        </h2>
        <p className="text-pretty text-ink-quiet">
          {t(isFemale ? "share.viewTextFemale" : "share.viewTextMale", {
            who,
            college: college?.name ?? "",
            seat,
          })}
        </p>
        <FamilyStadium profile={profile} graduate={graduate} />
      </section>
    </main>
  );
}
