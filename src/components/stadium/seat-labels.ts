// The wording for seats and seat views, in the chosen language: who sits in a block, and what
// a seat view shows. Arabic is the default, so callers that pass no language read Arabic.
// Features 12 and 13. Owner: stream 5 (3D stadium and world).
import type { College } from "@/contracts/domain";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import type { SeatBlock } from "@/three/stadium/seat-layout";
import type { SeatViewPlace } from "@/three/stadium/stadium-view-store";

const groupKeys = { men: "stadium.groupMen", women: "stadium.groupWomen" } as const;
const degreeKeys = {
  bachelor: "stadium.degreeBachelor",
  graduate: "stadium.degreeGraduate",
} as const;

/** "College of Computing and Mathematics · Men · Bachelor's" */
export function blockLabel(
  block: SeatBlock,
  colleges: College[],
  language: Language = defaultLanguage,
): string {
  const college = colleges.find((candidate) => candidate.code === block.collegeCode);
  return [
    college?.name ?? block.collegeCode,
    translate(language, groupKeys[block.group]),
    translate(language, degreeKeys[block.degreeGroup]),
  ].join(" · ");
}

/** The caption over a seat view, or the tap hint on the overview. */
export function placeCaption(
  place: SeatViewPlace | null,
  blocks: SeatBlock[],
  colleges: College[],
  language: Language = defaultLanguage,
): string {
  if (!place) return translate(language, "stadium.tapHint");
  if (place.kind === "family") return translate(language, "stadium.familySees");
  if (place.kind === "stand") return translate(language, "stadium.standView");
  const block = blocks.find((candidate) => candidate.id === place.blockId);
  const where = translate(language, "stadium.rowAndSeat", { row: place.row, number: place.number });
  const owner = place.isYours
    ? translate(language, "stadium.yourSeat")
    : block
      ? blockLabel(block, colleges, language)
      : place.blockId;
  return `${owner} · ${where}`;
}
