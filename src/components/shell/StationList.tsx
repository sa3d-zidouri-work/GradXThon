// The journey's stations as a bar that opens and closes. Closed, it shows the station the
// graduate is on; opened, it lists every station, numbered and grouped by phase, each saying
// where it stands. Tap a row to open that station.
// Requirements: tap to jump to any station; clear progress. Features 4 and 5.
// Owner: stream 3 (app shell and cards).
"use client";

import { useState } from "react";
import type { StationView } from "@/contracts/engine";
import { ChevronDownIcon } from "./icons";
import { describeStation, groupByPhase } from "./station-status";
import { StationDot, StationRow } from "./StationRow";

interface StationListProps {
  stations: StationView[];
  /** The station the graduate is on. */
  current: StationView;
  completedIds: string[];
  timeZone: string;
  onSelect: (stationId: string) => void;
}

const listId = "station-list";

export function StationList({
  stations,
  current,
  completedIds,
  timeZone,
  onSelect,
}: StationListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const statusOf = (station: StationView) =>
    describeStation(station, completedIds.includes(station.id), timeZone);

  return (
    <nav aria-label="محطات الرحلة" className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={listId}
        className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-start shadow-sm transition-colors hover:border-line-strong"
      >
        <StationDot order={current.order} tone={statusOf(current).tone} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs text-ink-quiet tabular-nums">
            أنت في المحطة {current.order} من {stations.length}
          </span>
          <span className="truncate font-bold">{current.title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
          {isOpen ? "إخفاء المحطات" : "كل المحطات"}
          <ChevronDownIcon
            className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {isOpen && (
        <div id={listId} className="flex animate-rise flex-col gap-5">
          {groupByPhase(stations).map((group) => (
            <section key={group.phase} className="flex flex-col gap-1">
              <h2 className="px-1 text-sm font-semibold text-ink-quiet">{group.phase}</h2>
              <ol className="overflow-hidden rounded-2xl border border-line bg-card">
                {group.stations.map((station) => (
                  <li key={station.id} className="border-b border-line last:border-b-0">
                    <StationRow
                      station={station}
                      status={statusOf(station)}
                      isSelected={station.id === current.id}
                      onSelect={() => onSelect(station.id)}
                    />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </nav>
  );
}
