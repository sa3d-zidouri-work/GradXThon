// What live mode says on ceremony night, like a flight status: the phase now, one line about
// this graduate (time to the start, their turn on stage, their exit wave), who is on stage,
// and the night's timeline. Every time comes from the journey engine.
// Feature 42. Owner: stream 9 (helper, live mode and prayer).
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { LivePhase } from "@/contracts/engine";
import {
  findCollege,
  getCeremonyNight,
  getCollegeMoment,
  getExitWindow,
  getLivePhase,
  getPlaceOnStage,
  getYourMoment,
} from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { timeUntil } from "./relative-time";

export interface LiveTimelineStep {
  phase: LivePhase;
  startsAt: number;
  state: "done" | "now" | "next";
}

export interface LiveStatus {
  phase: LivePhase;
  personalLine: string;
  /** Who is crossing the stage right now, during the procession. */
  onStageNow: string | null;
  timeline: LiveTimelineStep[];
}

const minute = 60_000;
/** How long "it's your turn now" stays up after your moment on stage. */
const yourTurnMinutes = 2;
/** From this many minutes before your moment, the banner says your turn is close. */
const getReadyMinutes = 10;

export function getLiveStatus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  now: number,
): LiveStatus | null {
  const phase = getLivePhase(data, now);
  if (phase === "before" || phase === "after") return null;
  const night = getCeremonyNight(data);
  const time = (moment: number) => formatInZone(moment, data.meta.timeZone, { timeStyle: "short" });
  const moment = getYourMoment(data, graduate) ?? getCollegeMoment(data, profile);
  const estimate = moment?.isEstimate ? " (تقديري)" : "";

  function personalLine(): string {
    if (phase === "gates-open" || phase === "seated") {
      return `يبدأ الحفل ${timeUntil(night.startsAt, now)}، الساعة ${time(night.startsAt)}.`;
    }
    if (phase === "speeches") {
      const yourTurn = moment ? `، وتمر بالمنصة نحو ${time(moment.startsAt)}${estimate}` : "";
      return `تبدأ المسيرة ${timeUntil(night.processionStartsAt, now)}${yourTurn}.`;
    }
    if (phase === "procession") {
      if (!moment) return "المسيرة جارية، والمنظمون ينادون كل كلية حين يحين دورها.";
      if (now < moment.startsAt - getReadyMinutes * minute) {
        return `تمر بالمنصة في المسيرة ${timeUntil(moment.startsAt, now)}، نحو ${time(moment.startsAt)}${estimate}.`;
      }
      if (now < moment.startsAt)
        return `اقترب دورك! تمر بالمنصة ${timeUntil(moment.startsAt, now)}.`;
      if (now < moment.startsAt + yourTurnMinutes * minute) return "دورك الآن: أنت تمر بالمنصة!";
      return "مبروك التخرج! واصل السير على المسار حتى بوابة الخروج، ثم إلى نقطة اللقاء بأهلك.";
    }
    const exit = getExitWindow(data, profile);
    if (!exit) return "تنتهي مسيرتك عند بوابة الخروج، ثم تلتقي بأهلك.";
    if (now < exit.leaveAt) {
      return `تخرج من بوابة الخروج ${timeUntil(exit.leaveAt, now)}، نحو ${time(exit.leaveAt)} (تقديري)، ثم تسلك ${exit.exitName}.`;
    }
    return `بعد بوابة الخروج اسلك ${exit.exitName} إلى نقطة اللقاء بأهلك، ثم توجهوا إلى الحافلة.`;
  }

  function onStageNow(): string | null {
    const place = phase === "procession" ? getPlaceOnStage(data, now) : null;
    if (!place) return null;
    const college = findCollege(data, place.collegeCode)?.name ?? place.collegeCode;
    const group = data.procession.groups.find((candidate) => candidate.id === place.groupId);
    return `يمر بالمنصة الآن: ${college}${group ? `، ${group.name}` : ""}`;
  }

  const steps: [LivePhase, number][] = [
    ["gates-open", night.gatesOpenAt],
    ["seated", night.lastArrivalsAt],
    ["speeches", night.startsAt],
    ["procession", night.processionStartsAt],
    ["exit", night.endsAt],
  ];
  return {
    phase,
    personalLine: personalLine(),
    onStageNow: onStageNow(),
    timeline: steps.map(([stepPhase, startsAt]) => ({
      phase: stepPhase,
      startsAt,
      state: stepPhase === phase ? "now" : startsAt < now ? "done" : "next",
    })),
  };
}
