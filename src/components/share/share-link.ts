// Puts a graduate's journey into a link and reads it back: the QR code that carries the
// journey to a phone (feature 47) and the family share link (feature 25) use the same
// short, readable query, e.g. ?g=female&c=CCM&d=bachelor&n=رهف. Plain TypeScript, tested.
// Owner: stream 4 (moments, sharing and offline).
import type { Degree, Gender, JourneyData, Profile } from "@/contracts/domain";
import { profileFromGraduate } from "@/engine";

export interface JourneyLink {
  profile: Profile;
  /** The time machine's moment, so the phone opens on the same day as the desktop. */
  simulatedNow?: number;
  stationId?: string;
}

const genders: Gender[] = ["male", "female"];
const degrees: Degree[] = ["bachelor", "master", "phd"];
const MAX_NAME_LENGTH = 60;

export function journeyLinkQuery({ profile, simulatedNow, stationId }: JourneyLink): string {
  const query = new URLSearchParams({
    g: profile.gender,
    c: profile.collegeCode,
    d: profile.degree,
  });
  if (profile.name) query.set("n", profile.name);
  if (profile.graduateId) query.set("id", profile.graduateId);
  if (simulatedNow !== undefined) query.set("at", String(simulatedNow));
  if (stationId) query.set("s", stationId);
  return query.toString();
}

/** Reads a link back; null when it does not describe a valid graduate in this data. */
export function readJourneyLink(query: URLSearchParams, data: JourneyData): JourneyLink | null {
  const known = data.graduates.find((graduate) => graduate.id === query.get("id"));
  const profile = known ? profileFromGraduate(known) : readProfile(query, data);
  if (!profile) return null;
  const at = Number(query.get("at"));
  const stationId = query.get("s");
  return {
    profile,
    simulatedNow: query.has("at") && Number.isFinite(at) ? at : undefined,
    stationId: data.stations.some((station) => station.id === stationId)
      ? (stationId ?? undefined)
      : undefined,
  };
}

function readProfile(query: URLSearchParams, data: JourneyData): Profile | null {
  const gender = genders.find((value) => value === query.get("g"));
  const degree = degrees.find((value) => value === query.get("d"));
  const college = data.colleges.find((candidate) => candidate.code === query.get("c"));
  if (!gender || !degree || !college) return null;
  const name = query.get("n")?.trim().slice(0, MAX_NAME_LENGTH);
  return { gender, degree, collegeCode: college.code, ...(name ? { name } : {}) };
}
