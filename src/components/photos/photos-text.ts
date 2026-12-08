// The Arabic words of the photos pages, in one place so they read as one voice.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import type { MatchStrength } from "@/photos/face-distance";

export const photosText = {
  pageTitle: "صوري من ليلة الحفل",
  pageLead: "صورة سيلفي واحدة، ونجمع لك كل صورك من الحفل في مكان واحد.",
  backToJourney: "رحلتي",

  consentTitle: "قبل أن نبدأ",
  consentPoints: [
    "نقرأ ملامح وجهك على جهازك فقط، ولا تُرفع صورتك إلى أي خادم.",
    "لا نحفظ صورتك ولا بصمة وجهك؛ تختفي حين تغلق الصفحة.",
    "لا نتعرف على الضيوف ولا العائلات، ولا يرى صورك أحد غيرك.",
  ],
  consentAgree: "أوافق، لنبدأ",

  referenceTitle: "صورة واحدة لوجهك",
  referenceLead: "وجهك واضح، بإضاءة جيدة، ومن دون نظارة شمسية.",
  takeSelfie: "التقط سيلفي",
  pickPhoto: "اختر صورة من جهازك",
  trySample: "أو جرّب بخريج من الألبوم التجريبي",
  cameraCapture: "التقط",
  cameraCancel: "إلغاء",
  cameraBlocked: "لم نتمكن من فتح الكاميرا. اختر صورة من جهازك بدلًا منها.",

  readingFace: "نقرأ ملامح وجهك على جهازك…",
  loadingModel: "نجهز نموذج الوجوه أول مرة (قرابة 7 ميغابايت)…",
  searching: (count: number) => `نبحث عنك في ${photoCount(count)}…`,
  noFace: "لم نجد وجهًا في الصورة. جرّب صورة أوضح.",
  faceTooSmall: "الوجه بعيد في الصورة. اقترب من الكاميرا وجرّب مرة أخرى.",
  modelFailed: "تعذر تشغيل نموذج الوجوه على هذا الجهاز. جرّب متصفحًا آخر.",

  found: (count: number) => `وجدنا لك ${photoCount(count)}`,
  foundNone: "لم نجد صورك في هذا الألبوم",
  foundNoneTip: "جرّب سيلفي أوضح بإضاءة أمامية، أو أضف صور الحفل من جهازك.",
  strength: { sure: "متأكدون", likely: "على الأغلب" } satisfies Record<MatchStrength, string>,
  notMe: "ليست أنا",
  savePhoto: "احفظ الصورة",
  close: "إغلاق",
  searchAgain: "ابحث بصورة أخرى",
  forgetAll: "امسح كل شيء",

  albumLabel: "الألبوم",
  noAlbum: "لا يوجد ألبوم بعد. أضف صور الحفل من جهازك للبحث فيها.",
  useOwnPhotos: "أضف صور الحفل من جهازك",
  indexing: (done: number, total: number) => `نفحص الصورة ${done} من ${total}…`,
  ownAlbumTitle: "صور من جهازك",

  teaserTitle: "صوري من الحفل",
  teaserLead: "سيلفي واحد يجمع لك كل صورك من ليلة الحفل.",
  teaserAction: "اعثر على صوري",
} as const;

/** "صورة واحدة", "صورتين", "5 صور", "12 صورة": Arabic counts the noun differently by number. */
export function photoCount(count: number): string {
  if (count === 1) return "صورة واحدة";
  if (count === 2) return "صورتين";
  if (count >= 3 && count <= 10) return `${count} صور`;
  return `${count} صورة`;
}

export function strengthLabel(strength: MatchStrength): string {
  return photosText.strength[strength];
}
