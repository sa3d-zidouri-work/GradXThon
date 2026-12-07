// When your family can arrive on ceremony day: any time that suits them, early or a bit late
// (organizers via Reval, Dec 7), with the engine's calmest slot and the crowd curve as a tip.
// Graduates have a fixed gathering time, so this is for their guests.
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
    <section aria-label="متى يصل أهلك" className="flex flex-col gap-2">
      <h3 className="font-bold">متى يصل أهلك</h3>
      <p>
        يصل أهلك في الوقت الذي يناسبهم، مبكرين أو متأخرين قليلًا حسب بُعد سكنهم. وإن أرادوا بوابات
        أهدأ فالأخف بين {time(onCeremonyDay(data, advisedSlot.time))} و{time(advice.arriveBy)}، والبوابات
        وقتها في {crowdWords[advice.crowdLevel]}.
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
