// The welcome side of the start screen: the journey's promise, the ceremony date from the data,
// and the running track with a runner already on the lap.
// Feature 1. Owner: stream 3 (app shell and cards).
"use client";

import { useReducedMotionConfig } from "motion/react";
import type { JourneyData } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { dateLocale } from "./date-locale";
import { TrackShape } from "./TrackShape";
import { lapPath, pointOnTrack, stationFraction } from "./track-geometry";

export function OnboardingHero({ data }: { data: JourneyData }) {
  const reduceMotion = useReducedMotionConfig();
  const t = useT();
  const locale = dateLocale(useLanguage());
  const { meta, stations } = data;
  const ceremonyDate = formatInZone(
    meta.ceremonyStartsAt,
    meta.timeZone,
    { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    locale,
  );
  const ceremonyTime = formatInZone(
    meta.ceremonyStartsAt,
    meta.timeZone,
    { timeStyle: "short" },
    locale,
  );

  return (
    <section className="flex flex-col gap-5">
      <p className="w-fit animate-rise rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
        {t("shell.classBadge", { batch: meta.batch })}
      </p>
      <h1 className="animate-rise text-4xl leading-tight font-bold [animation-delay:60ms] sm:text-5xl">
        {t("shell.appName")}
      </h1>
      <p className="max-w-md animate-rise text-lg leading-relaxed text-ink-quiet [animation-delay:120ms]">
        {t("shell.heroPromise", { count: stations.length })}
      </p>
      <div className="relative w-full max-w-md animate-rise [animation-delay:180ms]">
        <TrackShape className="w-full drop-shadow-[0_20px_40px_rgb(0_0_0/0.45)]">
          {stations.map((station, index) => {
            const point = pointOnTrack(stationFraction(index, stations.length));
            return <circle key={station.id} cx={point.x} cy={point.y} r={5} fill="var(--page)" />;
          })}
          {!reduceMotion && (
            <circle r={8} fill="var(--brand)" stroke="var(--page)" strokeWidth={2}>
              <animateMotion dur="9s" repeatCount="indefinite" path={lapPath()} />
            </circle>
          )}
        </TrackShape>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-xs text-white/80">{t("shell.graduationCeremony")}</p>
          <p className="text-sm font-bold sm:text-base">{ceremonyDate}</p>
          <p className="text-xs text-white/80">
            {ceremonyTime} · {meta.venue}
          </p>
        </div>
      </div>
    </section>
  );
}
