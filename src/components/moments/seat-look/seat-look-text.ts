// The words of "look around from your seat", in Arabic or English. The texts live in the
// moments message file; this fills in the seat's row and number.
// Owner: stream 4 (moments, sharing and offline).
import type { Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export function seatLookWords(language: Language) {
  const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) =>
    translate(language, key, values);
  return {
    name: t("moments.seatLookName"),
    seat: (row: number, number: number) => t("moments.seatLookSeat", { row, number }),
    collegeArea: t("moments.seatLookCollegeArea"),
    otherChair: (college: string, row: number, number: number) =>
      t("moments.seatLookOtherChair", { college, row, number }),
    inTheStands: t("moments.seatLookInTheStands"),
    turnThePhone: t("moments.seatLookTurn"),
    drag: t("moments.seatLookDrag"),
    backToYourSeat: t("moments.seatLookBackToYourSeat"),
    lookAtStage: t("moments.seatLookStage"),
    close: t("moments.close"),
  };
}
