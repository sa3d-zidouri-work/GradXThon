// Screen texts for the procession scene, its controls and the procession panel, in Arabic and
// English, read as "procession.<key>" through useT() or translate(), kept in one place so
// they read as one voice. Requirement: the whole site in Arabic and English.
// Features 10, 14 and 15. Owner: stream 6 (procession and figures).
import { defineMessages } from "../define-messages";

export const processionMessages = defineMessages({
  ar: {
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    timeline: "وقت المسيرة",
    speeds: "سرعة العرض",
    yourMoment: "لحظتي",
    walkWithMe: "امشِ معي",
    endWalk: "إنهاء الجولة",
    live: "مباشر",
    followNow: "الآن",
    estimate: "الأوقات تقديرية",
    onStage: "مرورك بالمنصة",
    nowOnStage: "يمر بالمنصة:",
    yourCrossing: "لحظتك",
    collegeCrossing: "دور كليتك",
    mapLabel: "خريطة المسيرة من الأعلى: كل نقطة خريج بلون كليته، والنقطة الذهبية أنت",
    panelTitle: "مكانك في المسيرة",
    placeInLine: "ترتيبك في المسيرة {place} من {total}",
    collegeTurn: "كليتك رقم {order} من {colleges} في مجموعتك",
    leaveSeat: "تقوم وتصطف",
    passStage: "تمر بالمنصة",
    throughExitGate: "تخرج من بوابة الخروج",
    approximatePlace: "هذا وقت أول خريج من كليتك؛ وقتك الدقيق يظهر عند ربط بياناتك.",
    estimateNote: "الأوقات تقديرية حتى تعتمد اللجنة المنظمة سرعة المسيرة.",
    familyTip: "شارك وقت لحظتك مع أهلك ليستعدوا للتصوير.",
    noPlace: "لم نجد مكانك في ترتيب المسيرة بعد.",
  },
  en: {
    play: "Play",
    pause: "Pause",
    timeline: "Procession time",
    speeds: "Playback speed",
    yourMoment: "My moment",
    walkWithMe: "Walk with me",
    endWalk: "End the walk",
    live: "Live",
    followNow: "Now",
    estimate: "Times are estimates",
    onStage: "You're crossing the stage",
    nowOnStage: "On stage:",
    yourCrossing: "Your moment",
    collegeCrossing: "Your college's turn",
    mapLabel:
      "The procession from above: each dot is a graduate in their college colour, and the gold dot is you",
    panelTitle: "Your place in the procession",
    placeInLine: "Your place in the procession: {place} of {total}",
    collegeTurn: "Your college is number {order} of {colleges} in your group",
    leaveSeat: "You stand and line up",
    passStage: "You cross the stage",
    throughExitGate: "You leave through the exit gate",
    approximatePlace:
      "This is the time of the first graduate from your college; your exact time shows once your details are linked.",
    estimateNote:
      "Times are estimates until the organizing committee confirms the procession's pace.",
    familyTip: "Share your moment's time with your family so they're ready to film.",
    noPlace: "We haven't found your place in the procession order yet.",
  },
});
