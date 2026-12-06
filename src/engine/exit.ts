// Exit windows: colleges leave the stadium in waves, in the order they walked, so the exits
// and the family meeting points never fill at once (features 22 and 23).
// Owner: stream 2 (journey engine).
import type { JourneyData, Profile } from "@/contracts/domain";
import type { ExitWindow } from "@/contracts/engine";
import { getCeremonyNight } from "./ceremony-night";
import { findCollegeStart, getProcessionLineUp } from "./line-up";

/** Each procession group leaves by the exit its graduates use (graduates.json stadium_exit). */
function exitByGroupId(data: JourneyData): Map<string, string> {
  const exits = new Map<string, string>();
  for (const group of data.procession.groups) {
    const member = data.graduates.find((graduate) => graduate.marchGroup === group.name);
    if (member) exits.set(group.id, member.stadiumExit);
  }
  return exits;
}

/**
 * Your college's exit wave. Everyone using the same exit leaves in walking order, spread
 * over the transfer time in crowd.json: a college that is a third of the way down that
 * exit's line leaves a third of the way into the transfer.
 */
export function getExitWindow(data: JourneyData, profile: Profile): ExitWindow | null {
  const collegeStart = findCollegeStart(data, profile);
  const exits = exitByGroupId(data);
  const exitName = collegeStart ? exits.get(collegeStart.groupId) : undefined;
  if (!collegeStart || !exitName) return null;
  const exitLine = getProcessionLineUp(data).filter(
    (place) => exits.get(place.groupId) === exitName,
  );
  const placesAhead = exitLine.filter((place) => place.position < collegeStart.position).length;
  const transferMs = data.crowd.exit.transferMinutes * 60_000;
  return {
    leaveAt:
      getCeremonyNight(data).endsAt + Math.round((placesAhead / exitLine.length) * transferMs),
    exitName,
    isEstimate: true,
  };
}
