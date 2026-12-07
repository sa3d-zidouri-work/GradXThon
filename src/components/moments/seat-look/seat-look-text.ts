// The words of "look around from your seat". Screen text is Arabic.
// Owner: stream 4 (moments, sharing and offline).

export const seatLookText = {
  name: "اجلس في مقعدك",
  seat: (row: number, number: number) => `مقعدك ليلة الحفل: صف ${row} · مقعد ${number}`,
  collegeArea: "منطقة كليتك ليلة الحفل",
  otherChair: (college: string, row: number, number: number) =>
    `مقعد في منطقة ${college} · صف ${row} · مقعد ${number}`,
  inTheStands: "في المدرجات مع الأهالي",
  turnThePhone:
    "ارفع جوالك واستدر لتنظر حولك، والمس أي مقعد لتجلس فيه. اسمك على الشاشات الكبيرة (إضافة من التطبيق)",
  drag: "اسحب لتنظر حولك، واضغط أي مقعد لتجلس فيه. اسمك على الشاشات الكبيرة (إضافة من التطبيق)",
  backToYourSeat: "عُد إلى مقعدي",
  lookAtStage: "انظر إلى المنصة",
  close: "إغلاق",
};
