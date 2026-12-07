// What the judge tour asks judges to notice on each station, one short Arabic line per
// station id from data/stations.json. A station without a line simply shows none.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).

const notesByStationId: Record<string, string> = {
  "graduation-status": "الرحلة تفتح على محطة اليوم بتوقيت الرياض، واسم الخريج وكليته على كل محطة.",
  "gown-schedule":
    "موعد الزي محسوب لهذا الخريج من بيانات المنظمين، والعدّاء يتقدّم على المضمار مع كل محطة.",
  "gown-pickup": "لكل محطة مشهد قصير ومجسّم ثلاثي الأبعاد، وقائمة ما تحضره تُحفظ على جهازك.",
  invitations: "ضيفان مجانًا: لكل ضيف تذكرة برمز QR تُرفض إن عُدّل الاسم.",
  rehearsal: "البروفة قبل الحفل بيوم، والعدّاد يحسب الوقت إلى ليلة الحفل.",
  parking: "موقفك من خريطة المنظمين المعتمدة، على حرم جامعي ثلاثي الأبعاد.",
  buses: "خط حافلتك ومحطاته من خطة المنظمين، يتحرك على الحرم.",
  gate: "طريقك من الموقف إلى بوابة الدخول، مع أقرب مصلى.",
  seating: "مقعدك في الملعب ثلاثي الأبعاد: اضغط أي مقعد لترى منظره، أو «اجلس في مقعدك».",
  procession: "لا تُسلَّم شهادات: لحظتك هي المسيرة أمام المنصة، وترى مكانك في الصف.",
  after: "محاكاة خروج الحشود ونقطة لقاء الأهل. على الجوال: هزّه لتحتفل مع دفعتك.",
};

export function tourNote(stationId: string): string | null {
  return notesByStationId[stationId] ?? null;
}
