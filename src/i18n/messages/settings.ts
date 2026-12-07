// Screen texts for the language and light/dark switches, in Arabic and English, read as
// "settings.<key>". Requirement: the whole site in Arabic and English, light and dark mode.
// Owner: integration.
import { defineMessages } from "../define-messages";

export const settingsMessages = defineMessages({
  ar: {
    switchLanguage: "عرض الموقع بالإنجليزية",
    otherLanguageName: "English",
    toDark: "التبديل إلى الوضع الداكن",
    toLight: "التبديل إلى الوضع الفاتح",
  },
  en: {
    switchLanguage: "View the site in Arabic",
    otherLanguageName: "العربية",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
  },
});
