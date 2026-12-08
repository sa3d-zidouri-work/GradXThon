// One station on the running track: a numbered marker you tap to jump to that station; green
// when done, glowing gold when open, a red dot when the organizers updated it. Today's station
// is a gold jewel that glows like a lamp, with a glint of light crossing it. Its spoken
// status is in Arabic or English.
// Features 5, 6 and 48. Owner: stream 3 (app shell and cards).
"use client";

import type { StationView } from "@/contracts/engine";
import { statusLabel } from "@/components/cards/card-text";
import { useLanguage } from "@/i18n/use-t";
import { CheckIcon } from "./icons";
import { pointOnTrack, stationFraction, toPercent } from "./track-geometry";

const statusStyles: Record<StationView["status"], string> = {
  done: "bg-green text-page",
  open: "bg-gold text-on-gold animate-beacon",
  upcoming: "bg-subtle text-ink-quiet ring-1 ring-line-strong",
};
const todayStyle =
  "bg-gold bg-[radial-gradient(circle_at_35%_30%,white,var(--gold)_45%,var(--gold-ink))] text-on-gold animate-lamp";

interface TrackMarkerProps {
  station: StationView;
  index: number;
  count: number;
  isSelected: boolean;
  isUpdated: boolean;
  onSelect: (stationId: string) => void;
}

export function TrackMarker(props: TrackMarkerProps) {
  const { station, index, count, isSelected, isUpdated, onSelect } = props;
  const position = toPercent(pointOnTrack(stationFraction(index, count)));
  const status = statusLabel(station.status, useLanguage());

  return (
    <button
      type="button"
      onClick={() => onSelect(station.id)}
      aria-label={`${station.order}. ${station.title} (${status})`}
      aria-current={isSelected ? "step" : undefined}
      title={station.title}
      style={position}
      className={`absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold transition-transform duration-300 before:absolute before:-inset-2.5 before:content-[''] hover:scale-110 sm:size-8 sm:text-sm ${
        station.isToday ? todayStyle : statusStyles[station.status]
      } ${isSelected ? "z-10 scale-125 ring-[3px] ring-white hover:scale-125" : ""}`}
    >
      {station.isToday && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        >
          <span className="absolute inset-y-[-20%] w-1/3 animate-glint bg-white/70 blur-[2px]" />
        </span>
      )}
      {station.status === "done" && !isSelected ? <CheckIcon className="size-4" /> : station.order}
      {isUpdated && (
        <span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-red ring-2 ring-page" />
      )}
    </button>
  );
}
