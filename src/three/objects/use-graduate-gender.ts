// Whether the miniatures dress the graduate in the men's bisht or the women's gown: the
// profile's gender, or the bisht before the profile is known.
// Feature 40. Owner: stream 8 (chapters and card objects).
import type { Gender } from "@/contracts/domain";
import { useJourneyStore } from "@/state/journey-store";

export function useGraduateGender(): Gender {
  return useJourneyStore((state) => state.profile?.gender) ?? "male";
}
