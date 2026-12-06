// Your moment: roughly when this graduate, or their college, crosses the stage (feature 14).
// Built on the procession line-up, so the card and the procession view always agree.
// Owner: stream 2 (journey engine).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { YourMoment } from "@/contracts/engine";
import { findCollegeStart, findPlaceInLine, getStageCrossingAt } from "./line-up";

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

/** For a typed profile with no graduate record: when their college starts crossing. */
export function getCollegeMoment(data: JourneyData, profile: Profile): YourMoment | null {
  const collegeStart = findCollegeStart(data, profile);
  if (!collegeStart) return null;
  return {
    startsAt: getStageCrossingAt(data, collegeStart.position),
    positionInLine: collegeStart.position,
    isEstimate: true,
  };
}
