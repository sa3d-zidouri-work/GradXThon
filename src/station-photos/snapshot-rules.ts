// When a station's snapshot opens, and the hashtags a shared snapshot carries. A snapshot
// opens once the graduate reaches the station: today's station, or any station already open
// or done. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { StationView } from "@/contracts/engine";
import type { Language } from "@/i18n/language";

/**
 * The university's hashtag. The left-to-right mark in front keeps the "#" before "KFUPM" when
 * it follows Arabic words on the same line.
 */
export const universityHashtag = "\u200E#KFUPM";

export function isSnapshotOpen(station: Pick<StationView, "status" | "isToday">): boolean {
  return station.isToday || station.status !== "upcoming";
}

/**
 * The station's own hashtag from its title: "#استلام_الزي" in Arabic, "#GownPickup" in
 * English. Marks that hashtags cannot hold (commas, brackets, dashes) are dropped.
 */
export function stationHashtag(title: string, language: Language): string {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (language === "ar") return `#${words.join("_")}`;
  return `#${words.map((word) => word[0].toUpperCase() + word.slice(1)).join("")}`;
}
