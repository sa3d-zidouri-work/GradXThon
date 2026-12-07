// Screen texts for the flying blueprint over each station page (its pins, units and note), in
// Arabic and English, read as "blueprint.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Owner: stream 3 (app shell and cards).
import { defineMessages } from "../define-messages";

export const blueprintMessages = defineMessages({
  ar: {
    yourSeat: "مقعدك",
    yourStageCrossing: "مرورك بالمنصة",
    gateNumber: "بوابة {id}",
    meters: "{value} م",
    kilometers: "{value} كم",
    estimatePlan: "مخطط تقريبي من خرائط المنظمين",
  },
  en: {
    yourSeat: "Your seat",
    yourStageCrossing: "You cross the stage",
    gateNumber: "Gate {id}",
    meters: "{value} m",
    kilometers: "{value} km",
    estimatePlan: "Approximate plan from the organizers' maps",
  },
});
