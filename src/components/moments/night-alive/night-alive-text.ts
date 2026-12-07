// The living night's words in Arabic or English: its name, the clock marks, the live counts
// and what the graduate is doing at each moment, filled with their own places from the data.
// The texts live in the moments message file; this picks and fills them.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
import { localeOf, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate, type MessageValues } from "@/i18n/translate";
import type { NightMarkId } from "./night-window";
import type { YourSpot } from "./your-spot";
import type { YourRoute } from "./your-route";

const markKeys = {
  "gates-open": "moments.aliveMarkGates",
  seated: "moments.aliveMarkSeated",
  start: "moments.aliveMarkStart",
  procession: "moments.aliveMarkProcession",
  "your-moment": "moments.aliveMarkYourMoment",
  exit: "moments.aliveMarkExit",
  "last-bus": "moments.aliveMarkLastBus",
} as const satisfies Record<NightMarkId, MessageKey>;

const captionKeys = {
  "gates-open": "moments.aliveCaptionGates",
  seated: "moments.aliveCaptionSeated",
  start: "moments.aliveCaptionStart",
  procession: "moments.aliveCaptionProcession",
  "your-moment": "moments.aliveCaptionYourMoment",
  exit: "moments.aliveCaptionExit",
  "last-bus": "moments.aliveCaptionLastBus",
} as const satisfies Record<NightMarkId, MessageKey>;

export function nightAliveWords(language: Language) {
  const say = (key: MessageKey, values?: MessageValues) => translate(language, key, values);
  const number = (value: number) => value.toLocaleString(localeOf(language));
  return {
    name: say("moments.aliveName"),
    launchDetail: say("moments.aliveLaunchDetail"),
    close: say("moments.close"),
    play: say("moments.alivePlay"),
    pause: say("moments.tourPause"),
    scrubber: say("moments.aliveScrubber"),
    backToFilm: say("moments.aliveBackToFilm"),
    noWebGL: say("moments.aliveNoWebGL"),
    you: say("moments.nightYou"),
    mark: (id: NightMarkId) => say(markKeys[id]),
    /** The caption the night shows as its clock passes each mark. */
    caption: (id: NightMarkId, firstName: string | null) =>
      id === "your-moment" && firstName
        ? say("moments.aliveCaptionNamedMoment", { name: firstName })
        : say(captionKeys[id]),
    counts: {
      seated: (count: number) => say("moments.aliveSeatedCount", { count: number(count) }),
      marching: (count: number) => say("moments.aliveMarchingCount", { count: number(count) }),
    },
    /** What the graduate is doing now, in their own places. */
    activity(spot: YourSpot, route: YourRoute): string {
      const { lot, line, building, meeting } = route.place;
      const meetingName = meeting ?? say("moments.aliveMeetingSquare");
      switch (spot.activity) {
        case null:
          return lot ? say("moments.aliveStartsAt", { lot }) : say("moments.aliveNotStarted");
        case "parked":
          return lot ? say("moments.aliveParked", { lot }) : say("moments.aliveParkedYourLot");
        case "to-bus":
          return line ? say("moments.aliveToBus", { line }) : say("moments.aliveToBusStop");
        case "riding":
          return line ? say("moments.aliveRiding", { line }) : say("moments.aliveRidingBus");
        case "to-building":
        case "gathering":
          return building
            ? say("moments.aliveGatherAt", { building })
            : say("moments.aliveGatherWithClass");
        case "to-gate":
          return say("moments.aliveToGate");
        case "to-seat":
          return say("moments.aliveToSeat");
        case "seated":
          return route.seat
            ? say("moments.aliveSeated", { row: route.seat.row, number: route.seat.number })
            : say("moments.aliveInCollegeArea");
        case "marching":
          return say("moments.aliveMarching", { position: number(route.positionInLine) });
        case "on-stage":
          return say("moments.aliveOnStage");
        case "to-family":
          return say("moments.aliveToFamily", { meeting: meetingName });
        case "with-family":
          return say("moments.aliveWithFamily", { meeting: meetingName });
      }
    },
  };
}

export type NightAliveWords = ReturnType<typeof nightAliveWords>;
