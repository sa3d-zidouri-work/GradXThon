// Screen texts for the journey progress bar, in Arabic and English, read as "progress.<key>"
// through useT() or translate(). Requirement: the whole site in Arabic and English.
// Owner: stream 3 (app shell and cards).
import { defineMessages } from "../define-messages";

export const progressMessages = defineMessages({
  ar: {
    label: "تقدمك في الرحلة",
    doneLead: "أنجزت",
    ofTotal: "من {total}",
    segment: "المحطة {order}: {title}",
    today: "اليوم",
  },
  en: {
    label: "Your journey progress",
    doneLead: "Done",
    ofTotal: "of {total}",
    segment: "Station {order}: {title}",
    today: "Today",
  },
});
