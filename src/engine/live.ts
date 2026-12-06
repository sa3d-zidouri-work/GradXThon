// Live ceremony mode: what is happening right now on ceremony night (feature 42).
// Owner: stream 2 (journey engine).
import type { JourneyData } from "@/contracts/domain";
import type { LivePhase } from "@/contracts/engine";
import { getCeremonyNight } from "./ceremony-night";

/**
 * The phase at this moment, read off the ceremony night clock: gates open with the first
 * arrival slot, everyone is seated with the last one, speeches run from the start until the
 * procession, the procession runs until the ceremony ends, then the exit and the transfer
 * home. "before" and "after" mean live mode is off.
 */
export function getLivePhase(data: JourneyData, now: number): LivePhase {
  const night = getCeremonyNight(data);
  const phaseStarts: [LivePhase, number][] = [
    ["after", night.transferEndsAt],
    ["exit", night.endsAt],
    ["procession", night.processionStartsAt],
    ["speeches", night.startsAt],
    ["seated", night.lastArrivalsAt],
    ["gates-open", night.gatesOpenAt],
  ];
  return phaseStarts.find(([, startsAt]) => now >= startsAt)?.[0] ?? "before";
}
