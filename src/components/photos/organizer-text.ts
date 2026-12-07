// The Arabic words of the organizer's sorting page. Feature: find all your photos (organizer
// side). Owner: stream 11 (find my photos).
import { photoCount } from "./photos-text";

/** "وجه واحد", "وجهان", "5 وجوه", "31 وجهًا". */
export function faceCount(count: number): string {
  if (count === 1) return "وجه واحد";
  if (count === 2) return "وجهان";
  if (count >= 3 && count <= 10) return `${count} وجوه`;
  return `${count} وجهًا`;
}

export const organizerText = {
  pageTitle: "فرز صور الحفل",
  pageLead: "صور الحفل كلها، وصورة واحدة لكل خريج، ونرتب لكل خريج ألبومه. يعمل على هذا الجهاز فقط.",

  albumStep: "١. صور الحفل",
  indexSample: "افحص صور الألبوم التجريبي",
  indexOwn: "أضف صورًا من جهازك",
  indexed: (photos: number, faces: number) =>
    `فهرسنا ${photoCount(photos)}، وفيها ${faceCount(faces)}.`,
  progress: (done: number, total: number, faces: number) =>
    `الصورة ${done} من ${total}، وجدنا ${faceCount(faces)} حتى الآن…`,
  downloadIndex: "نزّل فهرس الوجوه",

  castStep: "٢. صورة واحدة لكل خريج",
  castSample: "استخدم خريجي الألبوم التجريبي",
  castOwn: "أضف صور الخريجين",
  castOwnHint: "اسم كل ملف هو الرقم الجامعي للخريج، مثل s202077581.jpg",
  castReady: (count: number) => `عدد الخريجين الجاهزين: ${count}`,
  castSkipped: (names: string) => `لم نجد وجهًا واضحًا في: ${names}`,

  albumsStep: "٣. ألبوم كل خريج",
  albumsWaiting: "افحص صور الحفل وأضف صور الخريجين لنرتب الألبومات.",
  albumCount: (count: number) => (count === 0 ? "لا صور" : photoCount(count)),
  unnamed: (unknown: number, unsure: number) =>
    `بلا اسم: ${faceCount(unknown)} لا تشبه أي خريج (ضيوف وعائلات)، و${faceCount(unsure)} غير مؤكدة.`,
  failed: "تعذر تشغيل نموذج الوجوه على هذا الجهاز.",
} as const;
