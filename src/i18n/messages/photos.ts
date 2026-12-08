// Screen texts for the photos area, in Arabic and English, read as "photos.<key>" through
// useT(). The texts live in two files by page (the graduate's "صوري" page and the organizer's
// sorting page); this joins them into one area. Requirement: the whole site in Arabic and
// English. Feature: find all your photos. Owner: stream 11 (find my photos).
import { defineMessages } from "../define-messages";
import { photosFinderMessages as finder } from "./photos-finder";
import { photosOrganizerMessages as organizer } from "./photos-organizer";

export const photosMessages = defineMessages({
  ar: { ...finder.ar, ...organizer.ar },
  en: { ...finder.en, ...organizer.en },
});
