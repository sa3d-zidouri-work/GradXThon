// Where to pray on ceremony day, shown on the gate station: the prayer places near the
// stadium for this graduate (men's, women's and the guests' place), in Arabic and English.
// Feature 50. Owner: stream 9 (helper, live mode and prayer).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";

export function PrayerSpots({ profile }: StationPanelProps) {
  const t = useT();
  const spots = useJourneyData().prayer.spots.filter(
    (spot) => spot.forGender === "all" || spot.forGender === profile.gender,
  );
  if (spots.length === 0) return null;

  return (
    <section
      aria-labelledby="prayer-title"
      className="flex flex-col gap-2 rounded-2xl border border-line p-4"
    >
      <h3 id="prayer-title" className="font-bold">
        {t("helper.nearbySpots")}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {spots.map((spot) => (
          <li key={spot.id} className="rounded-xl bg-page px-3 py-2 text-sm">
            {spot.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
