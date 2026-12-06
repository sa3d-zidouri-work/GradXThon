// Live ceremony mode: what is happening right now on ceremony night (feature 42).
// Owner: stream 2 (journey engine). Stub until stream 2 implements it.
import type { JourneyData } from "@/contracts/domain";
import type { LivePhase } from "@/contracts/engine";

export function getLivePhase(_data: JourneyData, _now: number): LivePhase {
  return "before";
}
