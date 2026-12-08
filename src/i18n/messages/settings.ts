// Screen texts for the language and light/dark switches, in Arabic and English, read as
// "settings.<key>". Requirement: the whole site in Arabic and English, light and dark mode.
// Owner: integration.
import { defineMessages } from "../define-messages";

export const settingsMessages = defineMessages({
  ar: {
    switchLanguage: "عرض الموقع بالإنجليزية",
    darkMode: "الوضع الليلي",
  },
  en: {
    switchLanguage: "View the site in Arabic",
    darkMode: "Dark mode",
  },
});
