// Labels the shell reuses in more than one screen (gender, degree, countdown units, the name to
// greet), in the chosen language, so wording changes in one place (src/i18n/messages/shell.ts).
// Arabic is the default for callers that do not pass a language yet.
// Features 1, 6 and 7. Owner: stream 3 (app shell and cards).
import type { Degree, Gender, Profile } from "@/contracts/domain";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

const genderKeys: Record<Gender, MessageKey> = {
  male: "shell.graduateMale",
  female: "shell.graduateFemale",
};

const degreeKeys: Record<Degree, MessageKey> = {
  bachelor: "shell.degreeBachelor",
  master: "shell.degreeMaster",
  phd: "shell.degreePhd",
};

export const countdownUnitKeys = {
  days: "shell.unitDays",
  hours: "shell.unitHours",
  minutes: "shell.unitMinutes",
  seconds: "shell.unitSeconds",
} as const satisfies Record<string, MessageKey>;

export const degrees = Object.keys(degreeKeys) as Degree[];

export function genderLabel(gender: Gender, language: Language = defaultLanguage): string {
  return translate(language, genderKeys[gender]);
}

export function degreeLabel(degree: Degree, language: Language = defaultLanguage): string {
  return translate(language, degreeKeys[degree]);
}

/** The Arabic degree names, for screens that do not follow the language yet. */
export const degreeLabels: Record<Degree, string> = {
  bachelor: degreeLabel("bachelor"),
  master: degreeLabel("master"),
  phd: degreeLabel("phd"),
};

const classGraduateKeys: Record<Gender, MessageKey> = {
  male: "shell.classGraduateMale",
  female: "shell.classGraduateFemale",
};

/** "Class 57 graduate" for the graduate's gender (Arabic says it differently for each). */
export function classGraduate(
  gender: Gender,
  batch: number,
  language: Language = defaultLanguage,
): string {
  return translate(language, classGraduateKeys[gender], { batch });
}

/** The name to greet: the graduate's own, or "Class 57 graduate" when none was given. */
export function displayName(
  profile: Profile,
  batch: number,
  language: Language = defaultLanguage,
): string {
  return profile.name ?? classGraduate(profile.gender, batch, language);
}

/** The first letter of the name for the round avatar. */
export function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? "";
}
