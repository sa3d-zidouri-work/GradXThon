// Screen texts for the share area, in Arabic and English, read as "share.<key>" through
// useT() or translate(). The texts live in six files by screen (the share sheet, the pass,
// the family page, the live companion's words, station snapshots and their camera); this joins
// them into one area.
// Requirement: the whole site in Arabic and English. Owner: stream 4 (moments, sharing and
// offline).
import { defineMessages } from "../define-messages";
import { shareCameraMessages as camera } from "./share-camera";
import { shareCompanionMessages as companion } from "./share-companion";
import { shareFamilyMessages as family } from "./share-family";
import { shareMenuMessages as menu } from "./share-menu";
import { sharePassMessages as pass } from "./share-pass";
import { sharePhotosMessages as photos } from "./share-photos";

export const shareMessages = defineMessages({
  ar: { ...menu.ar, ...pass.ar, ...family.ar, ...companion.ar, ...photos.ar, ...camera.ar },
  en: { ...menu.en, ...pass.en, ...family.en, ...companion.en, ...photos.en, ...camera.en },
});
