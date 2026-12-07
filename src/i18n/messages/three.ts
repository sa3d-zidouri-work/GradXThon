// Screen texts drawn by the 3D scenes (the stadium screens, the campus walk button and the
// scene's label), in Arabic and English, read as "three.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Owner: streams 5 and 7 (3D stadium, campus).
import { defineMessages } from "../define-messages";

export const threeMessages = defineMessages({
  ar: {
    stadiumIn3d: "الاستاد ثلاثي الأبعاد",
    classCeremony: "حفل تخرج الدفعة {batch}",
    congratulations: "مبروك التخرج",
    stopWalking: "أوقف المشي",
    walkMeToMySeat: "امشِ معي إلى مقعدي",
  },
  en: {
    stadiumIn3d: "The stadium in 3D",
    classCeremony: "Class {batch} Graduation",
    congratulations: "Congratulations, graduate",
    stopWalking: "Stop walking",
    walkMeToMySeat: "Walk me to my seat",
  },
});
