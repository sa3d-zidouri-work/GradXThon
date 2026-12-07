// Exit windows: graduates leave the stadium by the procession itself. After the program they
// line up in the approved order, walk the route past the stage and out of their group's exit
// gate (men south-west, women south-east), so each college leaves as its march ends and the
// meeting points never fill at once
// (features 22 and 23). Owner: stream 2 (journey engine).
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ExitWindow } from "@/contracts/engine";
import { getExitNameByGroupId } from "./exit-plan";
import { findCollegeStart, getExitGateAt } from "./line-up";

/** Your college's exit wave: when its first graduate walks out of its group's exit gate. */
export function getExitWindow(data: JourneyData, profile: Profile): ExitWindow | null {
  const collegeStart = findCollegeStart(data, profile);
  const exitName = collegeStart ? getExitNameByGroupId(data).get(collegeStart.groupId) : undefined;
  if (!collegeStart || !exitName) return null;
  return {
    leaveAt: getExitGateAt(data, collegeStart.position),
    exitName,
    isEstimate: true,
  };
}
