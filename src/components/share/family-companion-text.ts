// The words of the live family companion: one headline and one line for each stage of the
// night, written about the graduate ("he" or "she") for the family reading it, in the chosen
// language (the texts are in src/i18n/messages/share-companion.ts).
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
import type { Graduate, JourneyData } from "@/contracts/domain";
import { getCeremonyNight } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate, type MessageValues } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";
import type { CompanionStage, FamilyCompanion } from "./family-companion";
import { zoneLocale } from "./zone-locale";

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
export const companionStepLabels: Record<CompanionStage, MessageKey> = {
  gathering: "share.stepGathering",
  seated: "share.stepSeated",
  speeches: "share.stepSpeeches",
  "in-line": "share.stepProcession",
  "get-ready": "share.stepProcession",
  "on-stage": "share.stepStage",
  graduated: "share.stepStage",
  exit: "share.stepExit",
};

/** Texts written twice, once about him and once about her. */
type Gendered =
  | "turnOwn"
  | "turnCollege"
  | "gatheringHeadline"
  | "gatheringDetail"
  | "seatedHeadline"
  | "getReadyOwn"
  | "getReadyCollege"
  | "onStageCollegeHeadline"
  | "onStageDetail"
  | "graduatedHeadline"
  | "graduatedDetail"
  | "exitDetail"
  | "exitFallback";

/** "1:45" until a moment, for the last minutes before the turn. */
export function minutesAndSeconds(until: number, now: number): string {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** English sentences start with a capital, also when they open on "your graduate". */
function sentence(text: string, language: Language): string {
  return language === "en" ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

export function companionWords(
  data: JourneyData,
  companion: FamilyCompanion,
  { who, isFemale, graduate }: CompanionReader,
  language: Language = defaultLanguage,
): CompanionWords {
  const text = (key: MessageKey, values?: MessageValues) => translate(language, key, values);
  const say = (base: Gendered, values?: MessageValues) => {
    const key = `share.${base}${isFemale ? "Female" : "Male"}` as const;
    return text(key, values);
  };
  const time = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { timeStyle: "short" }, zoneLocale(language));
  const night = getCeremonyNight(data);
  const { turn, exit } = companion;
  const estimate = turn?.isEstimate ? text("share.estimateMark") : "";
  const turnName = turn?.isOwn ? say("turnOwn") : say("turnCollege");
  const turnLine = turn
    ? text("share.turnLine", { turn: turnName, time: time(turn.startsAt), estimate })
    : "";
  const seat = graduate
    ? text("share.seatOnField", { row: graduate.seat.row, number: graduate.seat.number })
    : "";
  const gate = graduate ? text("share.gateSuffix", { gate: graduate.stadiumGate }) : "";
  const startsAt = time(night.startsAt);

  const words: Record<CompanionStage, CompanionWords> = {
    gathering: {
      headline: say("gatheringHeadline", { who }),
      detail: say("gatheringDetail", { gate, time: startsAt }),
    },
    seated: {
      headline: say("seatedHeadline", { who }),
      detail: text("share.seatedDetail", { seat, time: startsAt }),
    },
    speeches: {
      headline: text("share.speechesHeadline"),
      detail: text("share.speechesDetail", { time: time(night.processionStartsAt), turnLine }),
    },
    "in-line": {
      headline: text("share.inLineHeadline"),
      detail: turnLine || text("share.inLineDetail"),
    },
    "get-ready": {
      headline: text("share.getReadyHeadline"),
      detail: turn?.isOwn ? say("getReadyOwn", { who }) : say("getReadyCollege"),
    },
    "on-stage": {
      headline: turn?.isOwn
        ? text("share.onStageOwnHeadline", { who })
        : say("onStageCollegeHeadline"),
      detail: say("onStageDetail", { who }),
    },
    graduated: {
      headline: say("graduatedHeadline", { who }),
      detail: say("graduatedDetail"),
    },
    exit: {
      headline: text("share.exitHeadline"),
      detail: exit
        ? say("exitDetail", { who, exit: exit.exitName, time: time(exit.leaveAt) })
        : say("exitFallback", { who }),
    },
  };
  const { headline, detail } = words[companion.stage];
  return { headline: sentence(headline, language), detail: sentence(detail, language) };
}
