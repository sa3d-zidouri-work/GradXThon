// Gives the sample album's cast their names from the graduates list in /data (in the chosen
// language, through useJourneyData), so the photos pages name no one by hand.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import type { Graduate } from "@/contracts/domain";
import type { CastMember } from "@/photos/album-manifest";

export interface NamedCastMember extends CastMember {
  name: string;
}

export function nameCast(
  cast: readonly CastMember[],
  graduates: readonly Graduate[],
): NamedCastMember[] {
  return cast.map((member) => ({
    ...member,
    name:
      graduates.find((graduate) => graduate.studentId === member.studentId)?.name ??
      member.studentId,
  }));
}
