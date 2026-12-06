// Arrival advisor: when to arrive so the gates are quiet, from the crowd curve in crowd.json
// (feature 49). Owner: stream 2 (journey engine).
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ArrivalAdvice } from "@/contracts/engine";
import { onCeremonyDay } from "./ceremony-night";

/** A slot is busy compared with the busiest slot of the night. */
function crowdLevel(share: number, busiestShare: number): ArrivalAdvice["crowdLevel"] {
  const busyness = busiestShare > 0 ? share / busiestShare : 0;
  if (busyness < 1 / 3) return "low";
  if (busyness < 2 / 3) return "medium";
  return "high";
}

/**
 * Every arrival slot of ceremony day, earliest first, as advice: arrive by the end of the
 * slot (the next slot's start, or the ceremony start for the last one) and meet that crowd.
 */
export function getArrivalOptions(data: JourneyData): ArrivalAdvice[] {
  const slots = data.crowd.arrival;
  const busiestShare = Math.max(0, ...slots.map((slot) => slot.share));
  return slots.map((slot, index) => {
    const next = slots[index + 1];
    return {
      arriveBy: next ? onCeremonyDay(data, next.time) : data.meta.ceremonyStartsAt,
      crowdLevel: crowdLevel(slot.share, busiestShare),
      isEstimate: data.crowd.estimate,
    };
  });
}

/**
 * The quietest slot of the night; on a tie, the earliest, which leaves the most time before
 * the ceremony. crowd.json has one curve for every gate, so the profile does not change the
 * advice yet.
 */
export function getArrivalAdvice(data: JourneyData, _profile: Profile): ArrivalAdvice | null {
  const options = getArrivalOptions(data);
  if (options.length === 0) return null;
  const shares = data.crowd.arrival.map((slot) => slot.share);
  const quietest = shares.indexOf(Math.min(...shares));
  return options[quietest];
}
