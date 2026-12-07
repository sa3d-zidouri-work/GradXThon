// The night film's words in the chosen language: the line under each shot, filled with the
// graduate's own places from the data, and the titles of the opening and closing frames. The
// texts live in the moments message file; this fills in their values and numbers.
// Part of "your night in a minute". Owner: stream 4 (moments, sharing and offline).
import { localeOf, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate, type MessageValues } from "@/i18n/translate";

export function nightFilmWords(language: Language) {
  const say = (key: MessageKey, values?: MessageValues) => translate(language, key, values);
  const numberLocale = language === "ar" ? "ar-SA-u-nu-latn" : localeOf(language);
  return {
    name: say("moments.nightName"),
    launchDetail: (seconds: number) => say("moments.nightLaunchDetail", { seconds }),
    introTitle: (firstName: string | null) =>
      firstName
        ? say("moments.nightIntroTitleNamed", { name: firstName })
        : say("moments.nightIntroTitle"),
    introLine: (date: string) => say("moments.nightIntroLine", { date }),
    park: (lot: string, pickup: string | null) =>
      pickup ? say("moments.nightParkThenBus", { lot, pickup }) : say("moments.nightPark", { lot }),
    ride: (line: string, from: string, to: string) => say("moments.nightRide", { line, from, to }),
    gather: (building: string | null, gate: string) =>
      building
        ? say("moments.nightGatherThenEnter", { building, gate })
        : say("moments.nightEnter", { gate }),
    seat: (row: number, number: number) => say("moments.nightSeat", { row, number }),
    collegeArea: say("moments.nightCollegeArea"),
    sit: (seat: string) => say("moments.nightSit", { seat }),
    cross: (position: number) => say("moments.nightCross", { position }),
    leave: (exit: string, meeting: string) => say("moments.nightLeave", { exit, meeting }),
    clockLabel: say("moments.nightClock"),
    estimate: say("moments.nightEstimate"),
    endTitle: (firstName: string | null) =>
      firstName ? say("moments.nightEndNamed", { name: firstName }) : say("moments.nightEnd"),
    you: say("moments.nightYou"),
    walked: (meters: number) =>
      say("moments.nightWalked", { meters: meters.toLocaleString(numberLocale) }),
    rode: (meters: number) => say("moments.nightRode", { km: (meters / 1000).toFixed(1) }),
    stations: (count: number) => say("moments.nightStations", { count }),
    again: say("moments.nightAgain"),
    liveTheNight: say("moments.nightLive"),
    close: say("moments.close"),
  };
}

export type NightFilmWords = ReturnType<typeof nightFilmWords>;

/** The Arabic words, the default for the film's script. */
export const nightFilmText: NightFilmWords = nightFilmWords("ar");
