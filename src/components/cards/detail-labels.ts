// Labels for the men/women detail fields and the guest fields in data/stations.json, in the
// chosen language. Feature 4. Owner: stream 3 (app shell and cards).
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

const detailKeys: Record<string, MessageKey> = {
  window: "cards.detailWindow",
  location: "cards.detailLocation",
  dress_code: "cards.detailDressCode",
  not_allowed: "cards.detailNotAllowed",
  parking: "cards.detailParking",
  pickup: "cards.detailPickup",
  stadium_gate: "cards.detailStadiumGate",
  exit: "cards.detailExit",
};

const guestKeys: Record<string, MessageKey> = {
  arrival: "cards.guestArrival",
  stadium_gates: "cards.guestStadiumGates",
  activities: "cards.guestActivities",
};

/** The label of a detail field, or undefined for a field the data adds later. */
export function detailLabel(field: string, language: Language = defaultLanguage) {
  return Object.hasOwn(detailKeys, field) ? translate(language, detailKeys[field]) : undefined;
}

/** The label of a guest field, or undefined for a field the data adds later. */
export function guestLabel(field: string, language: Language = defaultLanguage) {
  return Object.hasOwn(guestKeys, field) ? translate(language, guestKeys[field]) : undefined;
}

/** The Arabic detail labels, for screens that do not follow the language yet. */
export const detailLabels: Record<string, string> = Object.fromEntries(
  Object.keys(detailKeys).map((field) => [field, detailLabel(field)!]),
);
