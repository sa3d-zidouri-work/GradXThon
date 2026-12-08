// Screen texts of the organizer's sorting page (/photos/organizer), in Arabic and English. Part
// of the photos area ("photos.<key>"); its counts use the photo and face forms of
// photos-finder.ts. Feature: find all your photos (organizer side).
// Owner: stream 11 (find my photos).
import { defineMessages } from "../define-messages";

export const photosOrganizerMessages = defineMessages({
  ar: {
    organizerTitle: "فرز صور الحفل",
    organizerLead:
      "صور الحفل كلها، وصورة واحدة لكل خريج، ونرتب لكل خريج ألبومه. يعمل على هذا الجهاز فقط.",
    albumStep: "١. صور الحفل",
    indexSample: "افحص صور الألبوم التجريبي",
    indexOwn: "أضف صورًا من جهازك",
    indexed: "فهرسنا {photos}، وفيها {faces}.",
    indexProgress: "الصورة {done} من {total}، وجدنا {faces} حتى الآن…",
    downloadIndex: "نزّل فهرس الوجوه",
    castStep: "٢. صورة واحدة لكل خريج",
    castSample: "استخدم خريجي الألبوم التجريبي",
    castOwn: "أضف صور الخريجين",
    castOwnHint: "اسم كل ملف هو الرقم الجامعي للخريج، مثل s202077581.jpg",
    castReady: "عدد الخريجين الجاهزين: {count}",
    castSkipped: "لم نجد وجهًا واضحًا في: {names}",
    albumsStep: "٣. ألبوم كل خريج",
    albumsWaiting: "افحص صور الحفل وأضف صور الخريجين لنرتب الألبومات.",
    unnamed: "بلا اسم: {unknown} لا تشبه أي خريج (ضيوف وعائلات)، و{unsure} غير مؤكدة.",
    organizerFailed: "تعذر تشغيل نموذج الوجوه على هذا الجهاز.",
  },
  en: {
    organizerTitle: "Sort the ceremony photos",
    organizerLead:
      "All the ceremony photos and one photo of each graduate, and we sort each graduate's album. Runs on this device only.",
    albumStep: "1. Ceremony photos",
    indexSample: "Scan the sample album's photos",
    indexOwn: "Add photos from your device",
    indexed: "Indexed {photos} with {faces}.",
    indexProgress: "Photo {done} of {total}, {faces} found so far…",
    downloadIndex: "Download the face index",
    castStep: "2. One photo of each graduate",
    castSample: "Use the sample album's graduates",
    castOwn: "Add graduates' photos",
    castOwnHint: "Name each file with the graduate's student number, such as s202077581.jpg",
    castReady: "Graduates ready: {count}",
    castSkipped: "No clear face found in: {names}",
    albumsStep: "3. Each graduate's album",
    albumsWaiting: "Scan the ceremony photos and add the graduates' photos to sort the albums.",
    unnamed:
      "Unnamed: {unknown} that look like no graduate (guests and families), and {unsure} not certain.",
    organizerFailed: "The face model couldn't run on this device.",
  },
});
