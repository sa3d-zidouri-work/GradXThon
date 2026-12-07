// Screen texts for the installable, offline-ready app (the install button, the iPhone steps and
// the offline notice), in Arabic and English, read as "pwa.<key>" through useT() or
// translate(). Requirement: the whole site in Arabic and English. Feature 30.
// Owner: stream 4 (moments, sharing and offline).
import { defineMessages } from "../define-messages";

export const pwaMessages = defineMessages({
  ar: {
    install: "ثبّت الرحلة على جهازك لتعمل دون إنترنت",
    iosSteps:
      "لتعمل الرحلة دون إنترنت ليلة الحفل: اضغط زر المشاركة في سفاري، ثم «إضافة إلى الشاشة الرئيسية».",
    offline: "أنت الآن دون اتصال، ورحلتك محفوظة على جهازك وتعمل كما هي.",
  },
  en: {
    install: "Install the journey on your device so it works without internet",
    iosSteps:
      "To use the journey without internet on ceremony night: tap the Share button in Safari, then “Add to Home Screen”.",
    offline: "You're offline. Your journey is saved on your device and works just the same.",
  },
});
