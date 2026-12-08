// "Your night, step by step" on the family page: the family's own evening on one line of
// stops, from arriving and the guest gates, through the start of the ceremony and their
// graduate's moment on stage, to where to wait for them afterwards. Guest times, gates and
// exits come from the data, in Arabic or English.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
"use client";

import type { Graduate, Profile } from "@/contracts/domain";
import { getYourMoment } from "@/engine";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";

interface PlanStop {
  title: string;
  time?: string;
  text?: string;
  gates?: [string, string][];
  isHighlight?: boolean;
}

interface FamilyNightPlanProps {
  profile: Profile;
  graduate: Graduate | null;
  who: string;
}

export function FamilyNightPlan({ profile, graduate, who }: FamilyNightPlanProps) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const { meta } = data;
  const isFemale = profile.gender === "female";
  const clock = (moment: number) =>
    formatInZone(moment, meta.timeZone, { timeStyle: "short" }, localeOf(language));
  const guests = Object.assign({}, ...data.stations.map((station) => station.guests ?? {}));
  const text = (value: unknown) => (typeof value === "string" ? value : undefined);
  const gates = typeof guests.stadium_gates === "object" ? guests.stadium_gates : null;
  const moment = getYourMoment(data, graduate);
  const afterExit = data.stations.at(-1)?.detailsByGender[profile.gender]?.exit;
  const exit = graduate?.stadiumExit ?? text(afterExit);

  const stops: PlanStop[] = [
    { title: t("share.planArrive"), text: text(guests.arrival) },
    { title: t("share.planGates"), gates: gates ? Object.entries(gates) : undefined },
    { title: t("share.planBefore"), text: text(guests.activities) },
    {
      title: t("share.planStart"),
      time: clock(meta.ceremonyStartsAt),
      text: t("share.planStartText"),
    },
  ];
  if (moment) {
    const detail = t(isFemale ? "share.momentDetailFemale" : "share.momentDetailMale", {
      time: clock(moment.startsAt),
      position: moment.positionInLine + 1,
    });
    stops.push({
      title: t("share.planMoment", { who }),
      time: clock(moment.startsAt),
      text: `${detail} ${t("share.planCamera")}`,
      isHighlight: true,
    });
  }
  if (exit) {
    stops.push({
      title: t("share.planAfter"),
      text: t(isFemale ? "share.planAfterFemale" : "share.planAfterMale", { who, exit }),
    });
  }

  return (
    <section
      aria-labelledby="family-plan-title"
      className="rounded-[2rem] border border-line bg-card p-5 sm:p-7"
    >
      <h2 id="family-plan-title" className="text-xl font-bold">
        {t("share.planTitle")}
      </h2>
      <ol className="mt-5 flex flex-col">
        {stops
          .filter((stop) => stop.text || stop.gates)
          .map((stop) => (
            <li key={stop.title} className="relative flex gap-4 pb-6 last:pb-0">
              <span
                aria-hidden
                className="absolute start-[0.6875rem] top-6 bottom-0 w-0.5 bg-line in-[li:last-child]:hidden"
              />
              <span
                aria-hidden
                className={`mt-1 size-6 shrink-0 rounded-full ring-4 ${
                  stop.isHighlight ? "animate-lamp bg-gold ring-gold/25" : "bg-brand ring-brand/15"
                }`}
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {stop.title}
                  {stop.time && (
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-sm text-gold-ink">
                      {stop.time}
                    </span>
                  )}
                </p>
                {stop.text && <p className="text-pretty text-ink-quiet">{stop.text}</p>}
                {stop.gates && (
                  <ul className="flex flex-wrap gap-2">
                    {stop.gates.map(([group, gate]) => (
                      <li
                        key={group}
                        className="rounded-xl border border-line bg-subtle px-3 py-1.5 text-sm"
                      >
                        <span className="text-ink-quiet">{group}: </span>
                        <span className="font-semibold">{gate}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
      </ol>
    </section>
  );
}
