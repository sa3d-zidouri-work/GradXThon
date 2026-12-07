// The journey data in the chosen language: the same facts, with the English wording from
// data/en laid over the Arabic texts when the site is in English. Components use this in
// place of getJourneyData(). Requirement: the whole site in Arabic and English.
// Owner: integration.
"use client";

import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { useLanguage } from "./use-t";

export function useJourneyData(): JourneyData {
  return getJourneyData(useLanguage());
}
