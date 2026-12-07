// Which stadium exit each procession group walks to: the graduates' stadium_exit names the
// exit, and campus.json's exit plans give its position. Men and women leave by different
// gates (organizers' seating CAD, gate map and ceremony doc p. 3).
// Features 22 and 23. Owner: stream 2 (journey engine).
import type { ProcessionFile } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";

type Point = ProcessionFile["route"][number];

/** Each procession group heads for the stadium_exit of its graduates. */
export function getExitNameByGroupId(data: JourneyData): Map<string, string> {
  const exits = new Map<string, string>();
  for (const group of data.procession.groups) {
    const member = data.graduates.find((graduate) => graduate.marchGroup === group.name);
    if (member) exits.set(group.id, member.stadiumExit);
  }
  return exits;
}

/** Where a group's exit gate is; the route's end when no exit plan names it. */
export function getGroupExitPosition(data: JourneyData, groupId: string): Point {
  const exitName = getExitNameByGroupId(data).get(groupId);
  const plan = data.campus.exitPlans.find((candidate) => candidate.exitName === exitName);
  return plan?.exitPosition ?? data.procession.route[data.procession.route.length - 1];
}
