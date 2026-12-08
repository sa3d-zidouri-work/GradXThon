// The one place the app gets its data from. To connect the real portal, write another
// JourneyDataSource and change the line marked below; nothing else changes. Each language is
// loaded once; components read it through useJourneyData() so it follows the chosen language.
// Requirement: system design (adapter ready for the real site). Owner: integration.
import type { JourneyData } from "@/contracts/domain";
import { defaultLanguage, type Language } from "@/i18n/language";
import { jsonDataSource } from "./json-source";
import type { JourneyDataSource } from "./source";

const activeSource: JourneyDataSource = jsonDataSource; // <- swap for the portal's source

const cached = new Map<Language, JourneyData>();

export function getJourneyData(language: Language = defaultLanguage): JourneyData {
  let data = cached.get(language);
  if (!data) {
    data = activeSource.load(language);
    cached.set(language, data);
  }
  return data;
}
