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
import { screenLocale } from "@/components/exit/screen-locale";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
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
  language: Language = defaultLanguage,
): LiveStatus | null {
  const phase = getLivePhase(data, now);
  if (phase === "before" || phase === "after") return null;
  const night = getCeremonyNight(data);
  const say = (key: MessageKey, values?: Record<string, string>) =>
    translate(language, key, values);
  const time = (moment: number) =>
    formatInZone(moment, data.meta.timeZone, { timeStyle: "short" }, screenLocale(language));
  const when = (moment: number) => timeUntil(moment, now, language);
  const moment = getYourMoment(data, graduate) ?? getCollegeMoment(data, profile);
  const estimate = moment?.isEstimate ? say("helper.estimateTag") : "";

  function personalLine(): string {
    if (phase === "gates-open" || phase === "seated") {
      return say("helper.startsIn", { when: when(night.startsAt), time: time(night.startsAt) });
    }
    if (phase === "speeches") {
      const yourTurn = moment
        ? say("helper.yourTurnAt", { time: time(moment.startsAt), estimate })
        : "";
      return say("helper.processionStartsIn", { when: when(night.processionStartsAt), yourTurn });
    }
    if (phase === "procession") {
      if (!moment) return say("helper.processionUnderWay");
      if (now < moment.startsAt - getReadyMinutes * minute) {
        const at = time(moment.startsAt);
        return say("helper.youCrossIn", { when: when(moment.startsAt), time: at, estimate });
      }
      if (now < moment.startsAt) return say("helper.turnIsClose", { when: when(moment.startsAt) });
      if (now < moment.startsAt + yourTurnMinutes * minute) return say("helper.yourTurnNow");
      return say("helper.congratulations");
    }
    const exit = getExitWindow(data, profile);
    if (!exit) return say("helper.marchEndsAtExit");
    if (now < exit.leaveAt) {
      const at = time(exit.leaveAt);
      return say("helper.leaveExitIn", {
        when: when(exit.leaveAt),
        time: at,
        exitName: exit.exitName,
      });
    }
    return say("helper.afterExitGate", { exitName: exit.exitName });
  }

  function onStageNow(): string | null {
    const place = phase === "procession" ? getPlaceOnStage(data, now) : null;
    if (!place) return null;
    const college = findCollege(data, place.collegeCode)?.name ?? place.collegeCode;
    const group = data.procession.groups.find((candidate) => candidate.id === place.groupId);
    const groupName = group ? say("helper.groupAfterCollege", { group: group.name }) : "";
    return say("helper.onStageNow", { college, group: groupName });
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
