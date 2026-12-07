// Exit windows: graduates leave the stadium by the procession itself. After the program they
// line up in the approved order, walk the route past the stage and out of the exit gate, so
// each college leaves as its march ends and the meeting points never fill at once
// (features 22 and 23). Owner: stream 2 (journey engine).
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ExitWindow } from "@/contracts/engine";
import { findCollegeStart, getExitGateAt } from "./line-up";

/** Each procession group heads for the meeting point of its graduates' stadium_exit. */
function exitByGroupId(data: JourneyData): Map<string, string> {
  const exits = new Map<string, string>();
  for (const group of data.procession.groups) {
    const member = data.graduates.find((graduate) => graduate.marchGroup === group.name);
    if (member) exits.set(group.id, member.stadiumExit);
  }
  return exits;
}

/** Your college's exit wave: when its first graduate walks out of the exit gate. */
export function getExitWindow(data: JourneyData, profile: Profile): ExitWindow | null {
  const collegeStart = findCollegeStart(data, profile);
  const exitName = collegeStart ? exitByGroupId(data).get(collegeStart.groupId) : undefined;
  if (!collegeStart || !exitName) return null;
  return {
    leaveAt: getExitGateAt(data, collegeStart.position),
    exitName,
    isEstimate: true,
  };
}
