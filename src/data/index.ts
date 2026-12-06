// The one place the app gets its data from. To connect the real portal, write another
// JourneyDataSource and change the line marked below; nothing else changes.
// Requirement: system design (adapter ready for the real site). Owner: integration.
import type { JourneyData } from "@/contracts/domain";
import { jsonDataSource } from "./json-source";
import type { JourneyDataSource } from "./source";

const activeSource: JourneyDataSource = jsonDataSource; // <- swap for the portal's source

let cached: JourneyData | null = null;

export function getJourneyData(): JourneyData {
  cached ??= activeSource.load();
  return cached;
}
