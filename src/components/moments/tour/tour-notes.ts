// What the judge tour asks judges to notice on each station, one short line per station id
// from data/stations.json, in Arabic or English. A station without a line simply shows none.
// Feature 46 (judge tour). Owner: stream 4 (moments, sharing and offline).
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

const noteKeysByStationId: Record<string, MessageKey> = {
  "graduation-status": "moments.noteGraduationStatus",
  "gown-schedule": "moments.noteGownSchedule",
  "gown-pickup": "moments.noteGownPickup",
  invitations: "moments.noteInvitations",
  rehearsal: "moments.noteRehearsal",
  parking: "moments.noteParking",
  buses: "moments.noteBuses",
  gate: "moments.noteGate",
  seating: "moments.noteSeating",
  procession: "moments.noteProcession",
  after: "moments.noteAfter",
};

export function tourNote(stationId: string, language: Language = defaultLanguage): string | null {
  const key = noteKeysByStationId[stationId];
  return key ? translate(language, key) : null;
}
