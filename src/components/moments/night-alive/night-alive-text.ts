// The living night's words: its name, the clock marks, the live counts and what the
// graduate is doing at each moment, filled with their own places from the data. Screen text
// is Arabic. Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
import type { NightMarkId } from "./night-window";
import type { YourSpot } from "./your-spot";
import type { YourRoute } from "./your-route";

const number = (value: number) => value.toLocaleString("ar-SA-u-nu-latn");

export const nightAliveText = {
  name: "الليلة كاملة، حيّة",
  launchDetail: "الحرم والاستاد في عالم واحد",
  estimate: "محاكاة تقديرية",
  close: "إغلاق",
  play: "تشغيل",
  pause: "إيقاف مؤقت",
  scrubber: "ساعة ليلة الحفل",
  backToFilm: "عُد إلى اللقطة السينمائية",
  noWebGL: "هذا العرض يحتاج جهازًا يدعم الرسوم ثلاثية الأبعاد",
  you: "أنت",
  marks: {
    "gates-open": "البوابات",
    seated: "الجلوس",
    start: "الحفل",
    procession: "المسيرة",
    "your-moment": "لحظتك",
    exit: "الخروج",
    "last-bus": "آخر حافلة",
  } satisfies Record<NightMarkId, string>,
  /** The caption the night shows as its clock passes each mark. */
  captions: {
    "gates-open": () => "البوابات تفتح والمواقف تبدأ تمتلئ",
    seated: () => "آخر الواصلين يأخذون مقاعدهم",
    start: () => "يبدأ الحفل",
    procession: () => "تبدأ المسيرة بألوان الكليات",
    "your-moment": (firstName: string | null) =>
      firstName ? `${firstName} على المنصة` : "لحظتك على المنصة",
    exit: () => "الخروج واللقاء في الساحات",
    "last-bus": () => "آخر حافلة تغادر الحرم",
  } satisfies Record<NightMarkId, (firstName: string | null) => string>,
  lotFill: (lot: string, share: number) =>
    share < 0.02 ? lot : `${lot} · ${number(Math.round(share * 100))}٪`,
  counts: {
    cars: (cars: number) => `${number(cars)} سيارة في المواقف`,
    stands: (share: number) => `المدرجات ${number(Math.round(share * 100))}٪`,
    seated: (count: number) => `${number(count)} خريج في مقعده`,
    marching: (count: number) => `${number(count)} في المسيرة`,
    home: (share: number) => `${number(Math.round(share * 100))}٪ عادوا إلى بيوتهم`,
  },
  /** What the graduate is doing now, in their own places. */
  activity(spot: YourSpot, route: YourRoute): string {
    const { lot, line, building, meeting } = route.place;
    switch (spot.activity) {
      case null:
        return lot ? `ليلتك تبدأ من ${lot}` : "ليلتك لم تبدأ بعد";
      case "parked":
        return `تركن سيارتك في ${lot ?? "موقفك"}`;
      case "to-bus":
        return `في الطريق إلى محطة ${line ?? "الحافلة"}`;
      case "riding":
        return `في ${line ?? "الحافلة"} إلى الاستاد`;
      case "to-building":
      case "gathering":
        return building ? `التجمع عند ${building}` : "التجمع مع دفعتك";
      case "to-gate":
        return "في الطريق إلى بوابتك";
      case "to-seat":
        return "تدخل الاستاد إلى مقعدك";
      case "seated":
        return route.seat
          ? `في مقعدك · صف ${route.seat.row} · مقعد ${route.seat.number}`
          : "في منطقة كليتك";
      case "marching":
        return `في المسيرة · رقمك ${number(route.positionInLine)}`;
      case "on-stage":
        return "على المنصة الآن!";
      case "to-family":
        return `في الطريق إلى أهلك في ${meeting ?? "ساحة اللقاء"}`;
      case "with-family":
        return `مع أهلك في ${meeting ?? "ساحة اللقاء"}`;
    }
  },
};
