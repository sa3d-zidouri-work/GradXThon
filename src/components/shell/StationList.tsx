// The whole journey as one numbered list, grouped by phase: each row says what the station
// answers and where it stands (done, needed now, opens on a day). Tap a row to open it.
// Requirements: tap to jump to any station; clear progress. Features 4 and 5.
// Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { CheckIcon } from "./icons";
import { describeStation, groupByPhase, type StationTone } from "./station-status";

const dotStyles: Record<StationTone, string> = {
  done: "bg-green text-on-brand",
  now: "bg-brand text-on-brand ring-4 ring-brand/15",
  open: "border-2 border-brand text-brand",
  later: "border border-line-strong text-ink-quiet",
  over: "bg-subtle text-ink-quiet",
};

const labelStyles: Record<StationTone, string> = {
  done: "text-green",
  now: "font-semibold text-brand",
  open: "text-brand",
  later: "text-ink-quiet",
  over: "text-ink-quiet",
};

interface StationListProps {
  stations: StationView[];
  selectedId: string | null;
  completedIds: string[];
  timeZone: string;
  onSelect: (stationId: string) => void;
}

export function StationList({
  stations,
  selectedId,
  completedIds,
  timeZone,
  onSelect,
}: StationListProps) {
  const t = useT();
  const language = useLanguage();
  return (
    <nav aria-label={t("shell.journeyStations")} className="flex flex-col gap-5">
      {groupByPhase(stations).map((group) => (
        <section key={group.phase} className="flex flex-col gap-1">
          <h2 className="px-1 text-sm font-semibold text-ink-quiet">{group.phase}</h2>
          <ol className="overflow-hidden rounded-2xl border border-line bg-card">
            {group.stations.map((station) => {
              const status = describeStation(
                station,
                completedIds.includes(station.id),
                timeZone,
                language,
              );
              const isSelected = station.id === selectedId;
              return (
                <li key={station.id} className="border-b border-line last:border-b-0">
                  <button
                    type="button"
                    onClick={() => onSelect(station.id)}
                    aria-current={isSelected ? "step" : undefined}
                    className="flex w-full items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-page aria-[current=step]:bg-brand-soft"
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${dotStyles[status.tone]}`}
                    >
                      {status.tone === "done" ? <CheckIcon className="size-4" /> : station.order}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{station.title}</span>
                      <span className="truncate text-sm text-ink-quiet">{station.question}</span>
                    </span>
                    <span className={`shrink-0 text-xs ${labelStyles[status.tone]}`}>
                      {status.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </nav>
  );
}
