// Gives the sample album's cast their names from the graduates list in /data, so the photos
// page names no one by hand. Feature: find all your photos. Owner: stream 11 (find my photos).
import { getJourneyData } from "@/data";
import type { CastMember } from "@/photos/album-manifest";

export interface NamedCastMember extends CastMember {
  name: string;
}

export function nameCast(cast: readonly CastMember[]): NamedCastMember[] {
  const { graduates } = getJourneyData();
  return cast.map((member) => ({
    ...member,
    name:
      graduates.find((graduate) => graduate.studentId === member.studentId)?.name ??
      member.studentId,
  }));
}
