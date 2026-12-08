// Texts the app folder needs: the installed app's name, the page titles of the family, ticket
// and parts pages, and the facts the helper's /api/ask answers name (seat, deadline, prayers),
// in Arabic and English, read as "app.<key>" through useT() or translate().
// Requirement: the whole site in Arabic and English. Features 25, 30 and 31.
// Owner: stream 4 (manifest and pages) and stream 9 (the helper's facts).
import { defineMessages } from "../define-messages";

export const appMessages = defineMessages({
  ar: {
    appName: "رحلة الخريج",
    appNameWithClass: "رحلة الخريج | الدفعة {batch}",
    appDescription: "دليلك خطوة بخطوة من تأكيد التخرج حتى ليلة الحفل وما بعدها، ويعمل دون اتصال.",
    homePageTitle: "رحلة الخريج | الدفعة {batch}",
    photosPageTitle: "رحلة الخريج | صوري من الحفل",
    photosOrganizerPageTitle: "رحلة الخريج | فرز صور الحفل",
    familyPageTitle: "رحلة الخريج | دليل العائلة",
    ticketPageTitle: "رحلة الخريج | تذكرة الحفل",
    partsPageTitle: "رحلة الخريج | قطع المجسم",
    seatFact: "المنطقة {zone}، الصف {row}، المقعد {number}",
    deadlineFact: "{label}: {day}، {time}",
    listJoiner: "، ",
    prayerAsr: "العصر",
    prayerMaghrib: "المغرب",
    prayerIsha: "العشاء",
  },
  en: {
    appName: "Graduate Journey",
    appNameWithClass: "Graduate Journey | Class {batch}",
    appDescription:
      "Your step-by-step guide from confirming graduation to ceremony night and beyond. Works offline.",
    homePageTitle: "Graduate Journey | Class {batch}",
    photosPageTitle: "Graduate Journey | My ceremony photos",
    photosOrganizerPageTitle: "Graduate Journey | Sorting the ceremony photos",
    familyPageTitle: "Graduate Journey | Family guide",
    ticketPageTitle: "Graduate Journey | Ceremony ticket",
    partsPageTitle: "Graduate Journey | Model parts",
    seatFact: "zone {zone}, row {row}, seat {number}",
    deadlineFact: "{label}: {day}, {time}",
    listJoiner: ", ",
    prayerAsr: "Asr",
    prayerMaghrib: "Maghrib",
    prayerIsha: "Isha",
  },
});
