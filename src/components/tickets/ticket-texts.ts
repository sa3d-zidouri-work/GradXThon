// Arabic screen texts for the guest tickets: the invitations panel, each ticket and the ticket
// page a guest opens. Feature: guest tickets (invitations station). Owner: stream 4.

export const ticketTexts = {
  panelTitle: "ادعُ ضيوفك",
  panelIntro: (count: string) =>
    `لك ${count} لحضور الحفل. اكتب اسم كل ضيف فتصدر له تذكرة برمز دخول، وكل تذكرة لشخص واحد فقط.`,
  freeAndExtra: "لكل خريج تذكرتان مجانيتان، ومن يحتاج أكثر يشتري تذاكر إضافية من الجامعة.",
  ticketCount: (count: number) => (count === 2 ? "تذكرتان" : `${count} تذاكر`),
  issued: (issued: number, total: number) => `أصدرت ${issued} من ${total}`,
  guestLabel: (slot: number) => `اسم الضيف ${slot}`,
  guestPlaceholder: "مثال: أمي",
  issue: "أصدر التذكرة",
  ticketNumber: (slot: number) => `تذكرة ${slot}`,
  sendWhatsApp: "أرسلها عبر واتساب",
  share: "شارك الرابط",
  copied: "نُسخ الرابط",
  open: "اعرض التذكرة",
  cancel: "ألغِ التذكرة",
  whatsAppMessage: (guest: string, graduate: string, link: string) =>
    `${guest}، يسعدني حضورك حفل تخرجي. هذه تذكرتك، اعرضها عند بوابة الجامعة:\n${link}\n${graduate}`,
  rehearsalBonus: "احضر البروفة لتحصل على دعوة إضافية مجانية.",
  demoNote: "تذاكر تجريبية لأغراض الهاكاثون؛ في البوابة الحقيقية تصدرها الجامعة وتتحقق منها.",
  pageTitle: "تذكرة حفل التخرج",
  invitedBy: "بدعوة من",
  guest: "الضيف",
  when: "الموعد",
  venue: "المكان",
  arrival: "الاستقبال",
  gates: "بوابات الضيوف",
  parking: "المواقف",
  parkingText: (lots: string, line: string | null, dropOff: string | null) =>
    `مواقف العوائل بالترتيب: ${lots}${line && dropOff ? `، ثم ${line} إلى ${dropOff}` : ""}.`,
  rules: "قبل الحضور",
  showAtGate: "اعرض هذا الرمز عند بوابة الجامعة، حيث يُمسح لتسجيل دخولك",
  familyGuide: "دليل العائلة كاملًا",
  brokenTitle: "لم نتعرف على هذه التذكرة",
  brokenText: "اطلب من الخريج إرسال رابط التذكرة مرة أخرى.",
  openJourney: "افتح رحلة الخريج",
};
