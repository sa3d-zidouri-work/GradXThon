// Screen texts for the offline-ready app (the offline notice), in Arabic and English, read as "pwa.<key>" through useT() or
// translate(). Requirement: the whole site in Arabic and English. Feature 30.
// Owner: stream 4 (moments, sharing and offline).
import { defineMessages } from "../define-messages";

export const pwaMessages = defineMessages({
  ar: {
    offline: "أنت الآن دون اتصال، ورحلتك محفوظة على جهازك وتعمل كما هي.",
  },
  en: {
    offline: "You're offline. Your journey is saved on your device and works just the same.",
  },
});
