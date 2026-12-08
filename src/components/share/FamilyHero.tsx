// The top of the family page: an invitation-style band in the graduate's college colour with
// their name, their college, the countdown to the ceremony, its date and the venue. In Arabic
// or English. Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import type { CSSProperties } from "react";
import type { College, Profile } from "@/contracts/domain";
import { CeremonyCountdown } from "@/components/shell/CeremonyCountdown";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";

interface FamilyHeroProps {
  profile: Profile;
  who: string;
  college: College | null;
  time: number;
}

export function FamilyHero({ profile, who, college, time }: FamilyHeroProps) {
  const { meta } = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const isFemale = profile.gender === "female";
  const date = formatInZone(
    meta.ceremonyStartsAt,
    meta.timeZone,
    { dateStyle: "full", timeStyle: "short" },
    localeOf(language),
  );
  const collegeColor = { "--college": college?.color ?? "var(--gold)" } as CSSProperties;

  return (
    <header
      style={collegeColor}
      className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(140deg,var(--college),var(--brand)_70%)] p-6 text-on-brand shadow-xl shadow-brand/20 sm:p-8"
    >
      <p className="text-sm font-medium opacity-85">
        {t("share.familyGuideHeading", { batch: meta.batch })}
      </p>
      <h1 className="mt-2 text-3xl font-bold first-letter:uppercase sm:text-4xl">
        {profile.name ?? who}
      </h1>
      {college && (
        <p className="mt-1 text-lg opacity-90">
          {t(isFemale ? "share.heroGraduatesFemale" : "share.heroGraduatesMale", {
            college: college.name,
          })}
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <CeremonyCountdown
          startsAt={meta.ceremonyStartsAt}
          now={time}
          gender={profile.gender}
          batch={meta.batch}
        />
        <div className="text-sm opacity-90">
          <p className="font-semibold">{date}</p>
          <p>{meta.venue}</p>
        </div>
      </div>
    </header>
  );
}
