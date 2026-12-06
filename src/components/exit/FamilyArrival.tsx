// When your family should arrive on ceremony day: the engine's advised slot and the crowd
// curve behind it. Graduates have a fixed gathering time, so the advice is for their guests.
// Feature 49 (view). Owner: stream 7 (campus, buses and exit).
"use client";

import type { Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getArrivalAdvice, getArrivalOptions } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { ArrivalCurve, crowdWords } from "./ArrivalCurve";
import { onCeremonyDay } from "./ceremony-day";
import { EstimateNote } from "./EstimateNote";

export function FamilyArrival({ profile }: { profile: Profile }) {
  const data = getJourneyData();
  const advice = getArrivalAdvice(data, profile);
  const options = getArrivalOptions(data);
  const advisedIndex = options.findIndex((option) => option.arriveBy === advice?.arriveBy);
  const advisedSlot = data.crowd.arrival[advisedIndex];
  if (!advice || !advisedSlot) return null;
  const time = (moment: number) => formatInZone(moment, data.meta.timeZone, { timeStyle: "short" });

  return (
    <section aria-label="أفضل وقت لوصول أهلك" className="flex flex-col gap-2">
      <h3 className="font-bold">أفضل وقت لوصول أهلك</h3>
      <p>
        انصح أهلك بالوصول بين {time(onCeremonyDay(data, advisedSlot.time))} و{time(advice.arriveBy)}
        ، والبوابات وقتها في {crowdWords[advice.crowdLevel]}.
      </p>
      <ArrivalCurve
        slots={data.crowd.arrival}
        options={options}
        advisedIndex={advisedIndex}
        timeZone={data.meta.timeZone}
      />
      {advice.isEstimate && <EstimateNote>منحنى الازدحام تقديري من إحاطة المنظمين.</EstimateNote>}
    </section>
  );
}
