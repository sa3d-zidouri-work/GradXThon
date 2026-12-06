// Arabic labels the shell reuses in more than one screen, so wording changes in one place.
// Features 1, 6 and 7. Owner: stream 3 (app shell and cards).
import type { Degree, Gender, Profile } from "@/contracts/domain";

export const genderLabels: Record<Gender, string> = { male: "خريج", female: "خريجة" };

export const degreeLabels: Record<Degree, string> = {
  bachelor: "بكالوريوس",
  master: "ماجستير",
  phd: "دكتوراه",
};

export const countdownUnitLabels = {
  days: "يوم",
  hours: "ساعة",
  minutes: "دقيقة",
  seconds: "ثانية",
} as const;

/** The name to greet: the graduate's own, or "خريجة الدفعة 57" when none was given. */
export function displayName(profile: Profile, batch: number): string {
  return profile.name ?? `${genderLabels[profile.gender]} الدفعة ${batch}`;
}

/** The first letter of the name for the round avatar. */
export function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? "";
}
