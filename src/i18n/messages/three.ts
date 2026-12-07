// Screen texts drawn by the 3D scenes (the stadium screens and stage towers, the campus walk
// button, the scene's label and the parts showroom), in Arabic and English, read as
// "three.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Owner: streams 5 and 7 (3D stadium, campus).
import { defineMessages } from "../define-messages";

export const threeMessages = defineMessages({
  ar: {
    stadiumIn3d: "الاستاد ثلاثي الأبعاد",
    classCeremony: "حفل تخرج الدفعة {batch}",
    /** The words on the stage towers, one per line, above the class number. */
    stageTower: "حفل تخرج الدفعة",
    congratulations: "مبروك التخرج",
    stopWalking: "أوقف المشي",
    walkMeToMySeat: "امشِ معي إلى مقعدي",
    partStage: "منصة الحفل",
    partStageNote: "شاشات LED وأبراج مضيئة وجسر إضاءة، على مقاس المخطط",
    partMast: "برج الإنارة",
    partMastNote: "هيكل فولاذي شبكي ومنصة صيانة و٢٤ كشافًا",
    partGate: "بوابة الاستاد",
    partGateNote: "أعمدة وبوابات حديدية ومداخل دوّارة ولافتة الرقم",
    partBus: "حافلة النقل",
    partBusNote: "تأخذ لون خطها، بأبواب ونوافذ وإضاءة ليلية",
    partSeats: "مقاعد كبار الشخصيات وهيئة التدريس",
    partSeatsNote: "٧٥ مقعدًا لكبار الشخصيات ومقاعد هيئة التدريس، في أماكنها من مخطط الجلوس",
    partStadium: "الاستاد ليلة الحفل",
    partStadiumNote: "كل القطع مركبة في أماكنها من المخطط",
  },
  en: {
    stadiumIn3d: "The stadium in 3D",
    classCeremony: "Class {batch} Graduation",
    stageTower: "Graduation Ceremony Class",
    congratulations: "Congratulations, graduate",
    stopWalking: "Stop walking",
    walkMeToMySeat: "Walk me to my seat",
    partStage: "The ceremony stage",
    partStageNote: "LED screens, lit towers and a lighting truss, sized to the plan",
    partMast: "Floodlight mast",
    partMastNote: "A steel lattice frame, a service platform and 24 floodlights",
    partGate: "Stadium gate",
    partGateNote: "Pillars, iron gates, turnstiles and the number sign",
    partBus: "Shuttle bus",
    partBusNote: "In its line's colour, with doors, windows and night lights",
    partSeats: "VIP and faculty seats",
    partSeatsNote: "75 VIP seats and the faculty seats, where the seating plan puts them",
    partStadium: "The stadium on ceremony night",
    partStadiumNote: "Every part in its place on the plan",
  },
});
