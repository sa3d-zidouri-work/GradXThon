// Screen texts for the app shell (header, start screen, splash), in Arabic and English, read
// as "shell.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Owner: stream 3 (app shell and cards).
import { defineMessages } from "../define-messages";

export const shellMessages = defineMessages({
  ar: {
    appName: "رحلة الخريج",
    universityAndClass: "جامعة الملك فهد للبترول والمعادن · حفل تخرج الدفعة {batch}",
    greeting: "أهلًا {name}",
    timeMachine: "آلة الزمن",
    easyRead: "قراءة أسهل",
    editDetails: "تعديل بياناتي",
    judgeTour: "جولة للمحكّمين",
    askOnce: "ثلاثة أسئلة، مرة واحدة فقط",
    savedOnPhone: "نحفظ إجاباتك على جهازك، ولا نسألك مجددًا.",
  },
  en: {
    appName: "Graduate Journey",
    universityAndClass: "King Fahd University of Petroleum & Minerals · Class {batch} graduation",
    greeting: "Welcome, {name}",
    timeMachine: "Time machine",
    easyRead: "Easier reading",
    editDetails: "Edit my details",
    judgeTour: "Judges' tour",
    askOnce: "Three questions, asked only once",
    savedOnPhone: "We save your answers on your device and won't ask again.",
  },
});
