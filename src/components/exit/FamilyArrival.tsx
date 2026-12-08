// When your family can arrive on ceremony day: any time that suits them, early or a bit late
// (organizers via Reval, Dec 7), with the engine's calmest slot and the crowd curve as a tip.
// Graduates have a fixed gathering time, so this is for their guests. In Arabic and English.
// Feature 49 (view). Owner: stream 7 (campus, buses and exit).
"use client";

import type { Profile } from "@/contracts/domain";
import { getArrivalAdvice, getArrivalOptions } from "@/engine";
import { localeOf } from "@/i18n/language";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { ArrivalCurve, crowdWords } from "./ArrivalCurve";
import { onCeremonyDay } from "./ceremony-day";

export function FamilyArrival({ profile }: { profile: Profile }) {
  const data = useJourneyData();
  const language = useLanguage();
  const t = useT();
  const advice = getArrivalAdvice(data, profile);
  const options = getArrivalOptions(data);
  const advisedIndex = options.findIndex((option) => option.arriveBy === advice?.arriveBy);
  const advisedSlot = data.crowd.arrival[advisedIndex];
  if (!advice || !advisedSlot) return null;
  const time = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { timeStyle: "short" }, localeOf(language));

  return (
    <section aria-label={t("exit.familyArrivalTitle")} className="flex flex-col gap-2">
      <h3 className="font-bold">{t("exit.familyArrivalTitle")}</h3>
      <p>
        {t("exit.familyArrivalAdvice", {
          from: time(onCeremonyDay(data, advisedSlot.time)),
          until: time(advice.arriveBy),
          crowd: t(crowdWords[advice.crowdLevel]),
        })}
      </p>
      <ArrivalCurve
        slots={data.crowd.arrival}
        options={options}
        advisedIndex={advisedIndex}
        timeZone={data.meta.timeZone}
      />
    </section>
  );
}
