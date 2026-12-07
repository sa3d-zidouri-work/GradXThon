// The words of "look around from your seat", in Arabic or English. The texts live in the
// moments message file; this fills in the seat's row and number.
// Owner: stream 4 (moments, sharing and offline).
import type { Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export function seatLookWords(language: Language) {
  return {
    name: translate(language, "moments.seatLookName"),
    seat: (row: number, number: number) =>
      translate(language, "moments.seatLookSeat", { row, number }),
    collegeArea: translate(language, "moments.seatLookCollegeArea"),
    turnThePhone: translate(language, "moments.seatLookTurn"),
    drag: translate(language, "moments.seatLookDrag"),
    lookAtStage: translate(language, "moments.seatLookStage"),
    close: translate(language, "moments.close"),
  };
}
