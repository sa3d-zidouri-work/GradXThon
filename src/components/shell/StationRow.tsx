// One station in the journey list: its number (or a check when done), what it answers and
// where it stands (done, needed now, opens on a day). Features 4 and 5.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { CheckIcon } from "./icons";
import type { StationStatusLine, StationTone } from "./station-status";

const dotStyles: Record<StationTone, string> = {
  done: "bg-green text-white",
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

export function StationDot({ order, tone }: { order: number; tone: StationTone }) {
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${dotStyles[tone]}`}
    >
      {tone === "done" ? <CheckIcon className="size-4" /> : order}
    </span>
  );
}

interface StationRowProps {
  station: StationView;
  status: StationStatusLine;
  isSelected: boolean;
  onSelect: () => void;
}

export function StationRow({ station, status, isSelected, onSelect }: StationRowProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isSelected ? "step" : undefined}
      className="flex w-full items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-page aria-[current=step]:bg-brand-soft"
    >
      <StationDot order={station.order} tone={status.tone} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{station.title}</span>
        <span className="truncate text-sm text-ink-quiet">{station.question}</span>
      </span>
      <span className={`shrink-0 text-xs ${labelStyles[status.tone]}`}>{status.label}</span>
    </button>
  );
}
