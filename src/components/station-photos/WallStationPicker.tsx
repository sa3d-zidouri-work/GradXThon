// The class wall's station picker: "All", then every station with how many snapshots it has
// so far, in one row that scrolls sideways on phones. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useT } from "@/i18n/use-t";

interface WallStationPickerProps {
  stations: { id: string; order: number; title: string }[];
  counts: Map<string, number>;
  total: number;
  picked: string | null;
  onPick: (stationId: string | null) => void;
}

const chip =
  "flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-line px-4 text-sm font-bold whitespace-nowrap aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand";

export function WallStationPicker({
  stations,
  counts,
  total,
  picked,
  onPick,
}: WallStationPickerProps) {
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("share.wallStations")}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
    >
      <button
        type="button"
        className={chip}
        aria-pressed={picked === null}
        onClick={() => onPick(null)}
      >
        {t("share.wallAll")} <span className="opacity-70">{total}</span>
      </button>
      {stations.map((station) => (
        <button
          key={station.id}
          type="button"
          className={`${chip} ${counts.has(station.id) ? "" : "opacity-55"}`}
          aria-pressed={picked === station.id}
          onClick={() => onPick(station.id)}
        >
          {station.order}. {station.title}
          <span className="opacity-70">{counts.get(station.id) ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
