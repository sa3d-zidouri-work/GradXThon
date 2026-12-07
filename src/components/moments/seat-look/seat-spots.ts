// "Sit anywhere, see anyone": where you sit when you tap a place during "look around from
// your seat": any graduate chair on the field (the caption names whose college area it is)
// or any spot in the stands, where the families sit. Plain math over the seat views of
// features 12 and 13, so it is tested. Captions in Arabic or English. Owner: stream 4 (moments, sharing and offline).
import type { JourneyData } from "@/contracts/domain";
import type { CameraShot, Vec3 } from "@/contracts/scene";
import type { SeatSpot } from "@/three/stadium/seat-layout";
import { chairViewShot, standViewShot } from "@/three/stadium/seat-view";
import { defaultLanguage, type Language } from "@/i18n/language";
import { seatLookWords } from "./seat-look-text";

export interface SittingSpot {
  shot: CameraShot;
  /** What the caption says about where you sit now. */
  caption: string;
  isYours: boolean;
}

const sameChair = (one: SeatSpot, other: SeatSpot | null) =>
  other !== null &&
  one.blockId === other.blockId &&
  one.row === other.row &&
  one.number === other.number;

/** Sitting in a graduate chair on the field: yours, or another graduate's. */
export function chairSpot(
  data: JourneyData,
  seat: SeatSpot,
  yourSeat: SeatSpot | null,
  hasSeat: boolean,
  language: Language = defaultLanguage,
): SittingSpot {
  const text = seatLookWords(language);
  const shot = chairViewShot(seat, data.seating.stage);
  if (sameChair(seat, yourSeat)) {
    return {
      shot,
      caption: hasSeat ? text.seat(seat.row, seat.number) : text.collegeArea,
      isYours: true,
    };
  }
  const college = data.colleges.find((each) => each.code === seat.collegeCode);
  return {
    shot,
    caption: text.otherChair(college?.name ?? "", seat.row, seat.number),
    isYours: false,
  };
}

/** Sitting in the stands, with the families. */
export function standSpot(
  data: JourneyData,
  point: Vec3,
  language: Language = defaultLanguage,
): SittingSpot {
  return {
    shot: standViewShot(point, data.seating.stage),
    caption: seatLookWords(language).inTheStands,
    isYours: false,
  };
}
