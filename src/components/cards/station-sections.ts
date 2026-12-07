// The order a station page walks the graduate through: what to do, when and where, the map or
// 3D step when the station has one, then what to prepare. Each station only gets the steps it
// has content for, so a step is never empty. Requirement: guide step by step; feature 4.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";

export type StationSectionId = "todo" | "when" | "see" | "prepare";

export interface StationSection {
  id: StationSectionId;
  title: string;
}

/** The station's steps in order; `seeTitle` is the heading of its map step, if it has one. */
export function stationSections(
  station: StationView,
  seeTitle: string,
  language: Language = defaultLanguage,
): StationSection[] {
  const sections: StationSection[] = [{ id: "todo", title: translate(language, "cards.stepTodo") }];
  sections.push({ id: "when", title: translate(language, "cards.stepWhen") });
  if (seeTitle) sections.push({ id: "see", title: seeTitle });
  if (station.bring.length > 0 || station.rules.length > 0 || station.note) {
    sections.push({ id: "prepare", title: translate(language, "cards.stepPrepare") });
  }
  return sections;
}

/** The DOM id of a section on the page, for the jump bar. */
export function sectionAnchor(stationId: string, sectionId: StationSectionId): string {
  return `${stationId}-${sectionId}`;
}
