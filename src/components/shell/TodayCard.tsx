// "ابدأ من هنا": today's station on the journey home, with its question, the first thing to do,
// its timing and one button that opens it. Requirement: open on today's station; feature 2.
// Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { relativeTime } from "@/components/cards/relative-time";
import { ArrowEndIcon } from "./icons";

interface TodayCardProps {
  station: StationView;
  now: number;
  onOpen: () => void;
}

function timingLine(station: StationView, now: number): string {
  if (station.status === "open") {
    const deadline = station.nextDeadline;
    return deadline
      ? `${deadline.label} ${relativeTime(deadline.at, now)}`
      : `تُغلق ${relativeTime(station.closesAt, now)}`;
  }
  if (station.status === "upcoming") return `تفتح ${relativeTime(station.opensAt, now)}`;
  return `انتهت ${relativeTime(station.closesAt, now)}`;
}

export function TodayCard({ station, now, onOpen }: TodayCardProps) {
  const firstStep = station.steps[0];
  return (
    <section
      aria-labelledby="today-title"
      className="flex flex-col gap-3 rounded-3xl border-2 border-green bg-card p-5 sm:p-6"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-green">
        <span aria-hidden="true" className="size-2 animate-beacon rounded-full bg-green" />
        ابدأ من هنا · المحطة {station.order}
      </p>
      <div>
        <h2 id="today-title" className="text-2xl font-bold text-brand">
          {station.title}
        </h2>
        <p className="text-ink-quiet">{station.question}</p>
      </div>
      {firstStep && (
        <p className="rounded-2xl bg-green-soft px-4 py-3 leading-relaxed">
          <span className="font-semibold">أول خطوة: </span>
          {firstStep}
        </p>
      )}
      <p className="text-sm text-ink-quiet">{timingLine(station, now)}</p>
      <button
        type="button"
        onClick={onOpen}
        className="group flex h-13 items-center justify-center gap-2 rounded-2xl bg-brand text-lg font-bold text-on-brand transition hover:bg-brand-deep active:scale-[0.98]"
      >
        افتح المحطة
        <ArrowEndIcon className="size-5 transition-transform group-hover:-translate-x-1" />
      </button>
    </section>
  );
}
