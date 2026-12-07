// Picks one of the organizers' sample graduates at random, for the persona switcher and for a
// judge tour started before anyone was chosen. Feature 46 (judge tour and persona switcher).
// Owner: stream 4 (moments, sharing and offline).
import type { JourneyData, Profile } from "@/contracts/domain";
import { profileFromGraduate } from "@/engine";

export function randomGraduateProfile(data: JourneyData): Profile {
  const graduate = data.graduates[Math.floor(Math.random() * data.graduates.length)];
  return profileFromGraduate(graduate);
}
