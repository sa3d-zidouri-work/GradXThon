// Reads one of the organizers' per-gender details from stations.json (for example "parking"
// or "pickup"), so panels and scenes reuse the organizers' own words instead of repeating them.
// Features 20 to 22. Owner: stream 7 (campus, buses and exit).
import type { Gender, JourneyData } from "@/contracts/domain";

/** The keys in stations.json that hold each graduate's lot, bus pickup and exit. */
export const detailKeys = { parking: "parking", pickup: "pickup", exit: "exit" } as const;

export function findDetailText(data: JourneyData, gender: Gender, key: string): string | null {
  for (const station of data.stations) {
    const value = station.detailsByGender[gender]?.[key];
    if (value) return Array.isArray(value) ? value.join("، ") : value;
  }
  return null;
}

/** True when the text names this id as a whole word: "P71 للطلاب" names "P71" but not "P7". */
export function textNamesId(text: string, id: string): boolean {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(text);
}
