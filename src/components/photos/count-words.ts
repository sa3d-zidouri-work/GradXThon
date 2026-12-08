// Counts of photos and faces in the chosen language. Arabic words a counted noun four ways
// (one, two, 3 to 10, 11 and more: "صورة واحدة", "صورتين", "5 صور", "12 صورة"), so each count
// has four texts in the photos area; English fills the same four with two wordings.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import type { Translator } from "@/i18n/use-t";

type CountForm = "One" | "Two" | "Few" | "Many";

function countForm(count: number): CountForm {
  if (count === 1) return "One";
  if (count === 2) return "Two";
  if (count >= 3 && count <= 10) return "Few";
  return "Many";
}

export function photoCount(t: Translator, count: number): string {
  return t(`photos.photo${countForm(count)}`, { count });
}

export function faceCount(t: Translator, count: number): string {
  return t(`photos.face${countForm(count)}`, { count });
}
