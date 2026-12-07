// Screen texts for the blueprint (the pins over each station's drawing and the gate names), in
// Arabic and English, read as "blueprint.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Owner: stream 3 (app shell and cards).
import { defineMessages } from "../define-messages";

export const blueprintMessages = defineMessages({
  ar: {
    yourLot: "موقفك {lot}",
    seatPlace: "صف {row} · مقعد {number}",
    yourCollegeArea: "منطقة كليتك",
    stage: "المنصة",
    yourStageCrossing: "مرورك بالمنصة",
    gateNumber: "بوابة {id}",
  },
  en: {
    yourLot: "Your parking: {lot}",
    seatPlace: "Row {row} · seat {number}",
    yourCollegeArea: "Your college's area",
    stage: "The stage",
    yourStageCrossing: "You cross the stage",
    gateNumber: "Gate {id}",
  },
});
