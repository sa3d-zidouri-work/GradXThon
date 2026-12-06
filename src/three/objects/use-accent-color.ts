// The graduate's own color for the miniatures (gown stole, car, seat): their college's color
// from data/colleges.json, or gold before the profile is known.
// Feature 40. Owner: stream 8 (chapters and card objects).
import { getJourneyData } from "@/data";
import { findCollege } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";
import { objectPalette } from "./palette";

export function useAccentColor(): string {
  const collegeCode = useJourneyStore((state) => state.profile?.collegeCode);
  if (!collegeCode) return objectPalette.gold;
  return findCollege(getJourneyData(), collegeCode)?.color ?? objectPalette.gold;
}
