// Arrival advisor: when to arrive so your gate is quiet (feature 49).
// Owner: stream 2 (journey engine). Stub until stream 2 implements it from crowd.json.
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ArrivalAdvice } from "@/contracts/engine";

export function getArrivalAdvice(_data: JourneyData, _profile: Profile): ArrivalAdvice | null {
  return null;
}
