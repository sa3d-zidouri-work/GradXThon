// The headings for the guest fields and the men/women detail fields in data/stations.json, as
// text keys, shown on the family page in the chosen language.
// Feature 25 (family share link). Owner: stream 4 (moments, sharing and offline).
import type { MessageKey } from "@/i18n/messages";

export const guestLabelKeys: Record<string, MessageKey> = {
  arrival: "share.guestArrival",
  stadium_gates: "share.guestStadiumGates",
  activities: "share.guestActivities",
};

export const detailLabelKeys: Record<string, MessageKey> = {
  window: "share.detailWindow",
  location: "share.detailLocation",
  dress_code: "share.detailDressCode",
  not_allowed: "share.detailNotAllowed",
  parking: "share.detailParking",
  pickup: "share.detailPickup",
  stadium_gate: "share.detailStadiumGate",
  exit: "share.detailExit",
};
