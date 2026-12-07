// Screen texts the journey engine writes into station texts (how a graduate's seat and place in
// the march read inside a sentence), in Arabic and English, read as "engine.<key>" through
// translate(). Requirement: the whole site in Arabic and English. Owner: stream 2 (journey
// engine); filled by stream 3's language batch.
import { defineMessages } from "../define-messages";

export const engineMessages = defineMessages({
  ar: {
    seatZone: "المنطقة",
    seatRow: "الصف",
    seatNumber: "المقعد",
    collegeOrderInMarch: "الكلية رقم",
  },
  en: {
    seatZone: "zone",
    seatRow: "row",
    seatNumber: "seat",
    collegeOrderInMarch: "college no.",
  },
});
