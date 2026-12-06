// Your moment: roughly when this graduate, or their college, crosses the stage (feature 14).
// Built on the procession line-up, so the card and the procession view always agree.
// Owner: stream 2 (journey engine).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { YourMoment } from "@/contracts/engine";
import { findPlaceInLine, getProcessionLineUp, getStageCrossingAt } from "./line-up";

/** The exact moment for a known graduate, from their seat's place in the line. */
export function getYourMoment(data: JourneyData, graduate: Graduate | null): YourMoment | null {
  if (!graduate) return null;
  const place = findPlaceInLine(data, graduate);
  if (!place) return null;
  return {
    startsAt: getStageCrossingAt(data, place.position),
    positionInLine: place.position,
    isEstimate: data.procession.estimate || data.seating.estimate,
  };
}

/**
 * For a graduate who typed their profile and has no record: when their college starts
 * crossing the stage, in the group that graduates of the same gender and degree walk with.
 */
export function getCollegeMoment(data: JourneyData, profile: Profile): YourMoment | null {
  const sameGroup = data.graduates.find(
    (graduate) => graduate.gender === profile.gender && graduate.degree === profile.degree,
  );
  const group = data.procession.groups.find(
    (candidate) => candidate.name === sameGroup?.marchGroup,
  );
  if (!group) return null;
  const firstOfCollege = getProcessionLineUp(data).find(
    (place) => place.groupId === group.id && place.collegeCode === profile.collegeCode,
  );
  if (!firstOfCollege) return null;
  return {
    startsAt: getStageCrossingAt(data, firstOfCollege.position),
    positionInLine: firstOfCollege.position,
    isEstimate: true,
  };
}
