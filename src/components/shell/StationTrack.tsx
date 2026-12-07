// The row of 11 stations: done, open or upcoming; tap one to jump to it.
// Features 5 and 6. Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { useJourneyStore } from "@/state/journey-store";

const statusStyles: Record<StationView["status"], string> = {
  done: "border-green text-green",
  open: "border-brand text-brand",
  upcoming: "border-line text-ink-quiet",
};

export function StationTrack({
  stations,
  selectedId,
}: {
  stations: StationView[];
  selectedId: string;
}) {
  const selectStation = useJourneyStore((state) => state.selectStation);
  return (
    <nav aria-label="محطات الرحلة" className="flex gap-2 overflow-x-auto pb-2">
      {stations.map((station) => (
        <button
          key={station.id}
          onClick={() => selectStation(station.id)}
          aria-current={station.id === selectedId ? "step" : undefined}
          className={`shrink-0 rounded-full border px-3 py-1 text-sm ${statusStyles[station.status]} ${
            station.id === selectedId ? "bg-card font-bold" : ""
          }`}
        >
          {station.order}. {station.title}
        </button>
      ))}
    </nav>
  );
}
