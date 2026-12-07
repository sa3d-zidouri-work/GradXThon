// The data source interface. Today the app reads the JSON files in /data; the real portal
// can implement this same interface with an API, and nothing else in the app changes.
// Requirement: system design (easy to connect to the real site). Owner: integration.
import type { JourneyData } from "@/contracts/domain";
import type { Language } from "@/i18n/language";

export interface JourneyDataSource {
  /** Loads, checks and normalizes everything the journey needs, worded in the language. */
  load(language?: Language): JourneyData;
}
