// Screen texts for the graduation pass (the hologram card and its QR code for the family), in
// Arabic and English. Part of the share area ("share.<key>").
// Feature 26 (story card), as a pass. Owner: stream 4 (moments, sharing and offline).
import { defineMessages } from "../define-messages";

export const sharePassMessages = defineMessages({
  ar: {
    openPass: "افتح بطاقة الخريج",
    passTitle: "بطاقة الخريج",
    passLabel: "بطاقة الخريج: {name}",
    passCeremony: "حفل التخرج",
    passQrAlt: "رمز QR لدليل العائلة",
    passFamilyNote: "لعائلتك: يمسحون الرمز فيعرفون بوابتهم وموعدهم ومكان جلوسك.",
    passSeatsEstimate: " المقاعد تقديرية.",
    passHint: "حرّك جوالك أو الفأرة، وشاهد البريق يتحرك",
    close: "إغلاق",
    fieldCeremony: "الحفل",
    fieldTime: "الوقت",
    fieldGate: "البوابة",
    fieldSeat: "مقعدك",
    fieldPlace: "مكانك",
    seatValue: "صف {row} · مقعد {number}",
    degreeBachelor: "بكالوريوس",
    degreeMaster: "ماجستير",
    degreePhd: "دكتوراه",
    blockMen: "الخريجون",
    blockWomen: "الخريجات",
    blockPostgraduate: "دراسات عليا",
  },
  en: {
    openPass: "Open my graduate pass",
    passTitle: "Graduate pass",
    passLabel: "Graduate pass: {name}",
    passCeremony: "Graduation",
    passQrAlt: "QR code for the family guide",
    passFamilyNote:
      "For your family: they scan the code to see their gate, their time and your seat.",
    passSeatsEstimate: " Seats are estimates.",
    passHint: "Move your phone or the mouse and watch the shine move",
    close: "Close",
    fieldCeremony: "Ceremony",
    fieldTime: "Time",
    fieldGate: "Gate",
    fieldSeat: "Your seat",
    fieldPlace: "Your place",
    seatValue: "Row {row} · Seat {number}",
    degreeBachelor: "Bachelor's",
    degreeMaster: "Master's",
    degreePhd: "PhD",
    blockMen: "Men graduates",
    blockWomen: "Women graduates",
    blockPostgraduate: "Postgraduate",
  },
});
