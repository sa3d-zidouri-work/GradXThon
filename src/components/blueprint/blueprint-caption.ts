// Which stations open with the picture, and what each picture says about itself: its title
// and the legend for its colors. Feature 28 (layout and motion).
// Owner: stream 3 (app shell and cards).

/** The drawing styles the legend can explain. */
export type LegendMark = "you" | "lot" | "stadium" | "walk" | "march" | "seats";

export interface LegendItem {
  mark: LegendMark;
  label: string;
}

export interface PictureCaption {
  title: string;
  legend: LegendItem[];
}

/** Only the stations about a place have a picture. */
const captions = {
  rehearsal: {
    title: "ملعب البروفة والحفل",
    legend: [
      { mark: "you", label: "المنصة" },
      { mark: "march", label: "مسار المسيرة" },
      { mark: "seats", label: "مقاعد الخريجين" },
    ],
  },
  parking: {
    title: "مواقف الحفل حول الاستاد",
    legend: [
      { mark: "you", label: "موقفك" },
      { mark: "lot", label: "مواقف الحفل" },
      { mark: "stadium", label: "الاستاد" },
    ],
  },
  gate: {
    title: "طريقك من مبنى التجمع إلى بوابتك",
    legend: [
      { mark: "you", label: "مبنى التجمع وبوابتك" },
      { mark: "walk", label: "طريق المشي" },
    ],
  },
  seating: {
    title: "مقعدك في الملعب",
    legend: [
      { mark: "you", label: "مقعدك" },
      { mark: "seats", label: "مقاعد كليتك" },
    ],
  },
  after: {
    title: "طرق الخروج ونقطة اللقاء",
    legend: [
      { mark: "you", label: "نقطة اللقاء" },
      { mark: "walk", label: "طرق الخروج" },
    ],
  },
} satisfies Record<string, PictureCaption>;

export type PictureStation = keyof typeof captions;

export function hasPicture(stationId: string): stationId is PictureStation {
  return stationId in captions;
}

export function pictureCaption(stationId: PictureStation): PictureCaption {
  return captions[stationId];
}
