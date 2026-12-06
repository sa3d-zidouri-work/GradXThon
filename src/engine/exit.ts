// Exit windows: staggered leaving times by college after the ceremony (features 22 and 23).
// Owner: stream 2 (journey engine). Stub until stream 2 implements it.
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ExitWindow } from "@/contracts/engine";

export function getExitWindow(_data: JourneyData, _profile: Profile): ExitWindow | null {
  return null;
}
