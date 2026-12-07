// The Arabic words of the live family companion: one headline and one line for each stage of
// the night, written about the graduate ("he" or "she") for the family reading it.
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
import type { Graduate, JourneyData } from "@/contracts/domain";
import { getCeremonyNight } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import type { CompanionStage, FamilyCompanion } from "./family-companion";

export interface CompanionWords {
  headline: string;
  detail: string;
}

export interface CompanionReader {
  /** The graduate's first name, or "your graduate". */
  who: string;
  isFemale: boolean;
  graduate: Graduate | null;
}

/** Short names for the row of steps. */
export const companionStepLabels: Record<CompanionStage, string> = {
  gathering: "التجمع",
  seated: "الجلوس",
  speeches: "الافتتاح",
  "in-line": "المسيرة",
  "get-ready": "المسيرة",
  "on-stage": "المنصة",
  graduated: "المنصة",
  exit: "الخروج",
};

/** "1:45" until a moment, for the last minutes before the turn. */
export function minutesAndSeconds(until: number, now: number): string {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function companionWords(
  data: JourneyData,
  companion: FamilyCompanion,
  { who, isFemale, graduate }: CompanionReader,
): CompanionWords {
  const say = (male: string, female: string) => (isFemale ? female : male);
  const time = (moment: number) => formatInZone(moment, data.meta.timeZone, { timeStyle: "short" });
  const night = getCeremonyNight(data);
  const { turn, exit } = companion;
  const estimate = turn?.isEstimate ? " (تقديري)" : "";
  const turnName = turn?.isOwn ? say("دوره", "دورها") : say("دور كليته", "دور كليتها");
  const turnLine = turn ? `${turnName} على المنصة نحو ${time(turn.startsAt)}${estimate}.` : "";
  const seat = graduate ? `، الصف ${graduate.seat.row}، المقعد ${graduate.seat.number}` : "";

  const words: Record<CompanionStage, CompanionWords> = {
    gathering: {
      headline: `${who} ${say("يتجمع مع كليته", "تتجمع مع كليتها")} الآن`,
      detail: `${say("يدخل", "تدخل")} الاستاد${graduate ? ` من ${graduate.stadiumGate}` : ""}. يبدأ الحفل الساعة ${time(night.startsAt)}.`,
    },
    seated: {
      headline: `${who} في ${say("مقعده", "مقعدها")} الآن`,
      detail: `في أرض الملعب${seat}. يبدأ الحفل الساعة ${time(night.startsAt)}.`,
    },
    speeches: {
      headline: "بدأ الحفل: الافتتاح والكلمات",
      detail: `تبدأ المسيرة الساعة ${time(night.processionStartsAt)}. ${turnLine}`,
    },
    "in-line": {
      headline: "المسيرة بدأت",
      detail: turnLine || "المنظمون ينادون كل كلية حين يحين دورها.",
    },
    "get-ready": {
      headline: "جهّزوا الكاميرا!",
      detail: turn?.isOwn
        ? `${who} ${say("يصعد", "تصعد")} إلى المنصة بعد لحظات.`
        : `${say("كليته تصعد", "كليتها تصعد")} إلى المنصة بعد لحظات.`,
    },
    "on-stage": {
      headline: turn?.isOwn
        ? `${who} على المنصة الآن!`
        : `${say("كليته", "كليتها")} على المنصة الآن!`,
      detail: turn?.isOwn
        ? `${say("يستلم شهادته", "تستلم شهادتها")} هذه اللحظة.`
        : `${who} ${say("يعبر", "تعبر")} المنصة مع ${say("زملائه", "زميلاتها")}.`,
    },
    graduated: {
      headline: `مبروك! ${who} ${say("استلم شهادته", "استلمت شهادتها")}`,
      detail: `${say("يعود إلى مقعده", "تعود إلى مقعدها")} حتى نهاية المسيرة.`,
    },
    exit: {
      headline: "انتهى الحفل، مبروك التخرج",
      detail: exit
        ? `${say("يخرج", "تخرج")} ${who} من ${exit.exitName} نحو ${time(exit.leaveAt)} (تقديري).`
        : `${say("يخرج", "تخرج")} ${who} من ${say("مخرجه المخصص", "مخرجها المخصص")}، ثم اللقاء بكم.`,
    },
  };
  return words[companion.stage];
}
