// The night film's words: the line under each shot, filled with the graduate's own places
// from the data, and the titles of the opening and closing frames. Screen text is Arabic.
// Part of "your night in a minute". Owner: stream 4 (moments, sharing and offline).

export const nightFilmText = {
  name: "ليلتك في دقيقة",
  launchDetail: (seconds: number) => `على الخريطة · ${seconds} ثانية`,
  introTitle: (firstName: string | null) => (firstName ? `ليلة تخرّج ${firstName}` : "ليلة تخرّجك"),
  introLine: (date: string) => `${date} · من موقفك إلى المنصة`,
  park: (lot: string, pickup: string | null) =>
    pickup ? `أوقف سيارتك في ${lot}، ثم اركب الحافلة من ${pickup}` : `أوقف سيارتك في ${lot}`,
  ride: (line: string, from: string, to: string) => `${line} يأخذك من ${from} إلى ${to}`,
  gather: (building: string | null, gate: string) =>
    building ? `تجمّع عند ${building}، ثم ادخل من ${gate}` : `ادخل من ${gate}`,
  seat: (row: number, number: number) => `صف ${row} · مقعد ${number}`,
  collegeArea: "منطقة كليتك",
  sit: (seat: string) => `${seat}. يبدأ الحفل وأنت في مكانك`,
  cross: (position: number) =>
    `تصطف مع كليتك وتمشي في المسيرة مرورًا بالمنصة. أنت رقم ${position} في المسيرة`,
  leave: (exit: string, meeting: string) => `تخرج من ${exit} وتلتقي بأهلك في ${meeting}`,
  clockLabel: "ساعة الحفل",
  /** "Shot 2 of 6", in words so the numbers keep their order right to left. */
  shotCount: (shot: number, total: number) => `${shot} من ${total}`,
  endTitle: (firstName: string | null) => (firstName ? `هذه ليلتك يا ${firstName}` : "هذه ليلتك"),
  you: "أنت",
  walked: (meters: number) => `${meters.toLocaleString("ar-SA-u-nu-latn")} متر مشيًا`,
  rode: (meters: number) => `${(meters / 1000).toFixed(1)} كم بالحافلة`,
  stations: (count: number) => `${count} محطات في ليلة واحدة`,
  again: "شاهد مجددًا",
  liveTheNight: "عِش ليلة الحفل الآن",
  close: "إغلاق",
};
