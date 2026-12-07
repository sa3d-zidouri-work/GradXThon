// When your family should arrive on ceremony day: the engine's advised slot and the crowd
// curve behind it. Graduates have a fixed gathering time, so the advice is for their guests.
// Feature 49 (view). Owner: stream 7 (campus, buses and exit).
"use client";

import type { Profile } from "@/contracts/domain";
import { getArrivalAdvice, getArrivalOptions } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { ArrivalCurve, crowdWords } from "./ArrivalCurve";
import { onCeremonyDay } from "./ceremony-day";
import { EstimateNote } from "./EstimateNote";
import { screenLocale } from "./screen-locale";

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
    formatInZone(moment, data.meta.timeZone, { timeStyle: "short" }, screenLocale(language));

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
      {advice.isEstimate && <EstimateNote>{t("exit.crowdCurveEstimate")}</EstimateNote>}
    </section>
  );
}
