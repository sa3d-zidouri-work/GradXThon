// The journey progress bar: the 11 stations as segments grouped by phase, finished ones
// filled, the station on screen glowing gold, and a "today" playhead moving along with the
// dates. Each segment opens its station, and a streak of light runs from the old station to the
// new one (StrideTrail). Sits in the teal home header and atop each station.
// Requirement: show progress clearly; features 4 and 28. Owner: stream 3 (app shell and cards).
"use client";

import { useRef } from "react";
import { StrideTrail, strideSegmentProps } from "@/components/moments/StrideTrail";
import type { StationView } from "@/contracts/engine";
import type { StationTone } from "@/components/shell/station-status";
import { useT } from "@/i18n/use-t";
import { progressPhases, todayAlongJourney } from "./journey-progress";

type Surface = "brand" | "page";

interface JourneyProgressProps {
  stations: StationView[];
  completedIds: string[];
  currentId: string | null;
  now: number;
  timeZone: string;
  surface: Surface;
  onSelect: (stationId: string) => void;
}

const toneColors: Record<Surface, Record<StationTone, string>> = {
  brand: {
    done: "bg-on-brand",
    now: "bg-[#9fd3b5] dark:bg-[#1d5a3c]",
    open: "bg-[#9fd3b5]/60 dark:bg-[#1d5a3c]/60",
    later: "bg-on-brand/25",
    over: "bg-on-brand/15",
  },
  page: {
    done: "bg-brand",
    now: "bg-green",
    open: "bg-green/55",
    later: "bg-line-strong/70",
    over: "bg-line",
  },
};

const quiet: Record<Surface, string> = { brand: "text-on-brand/70", page: "text-ink-quiet" };
const loud: Record<Surface, string> = { brand: "text-on-brand", page: "text-ink" };

export function JourneyProgress(props: JourneyProgressProps) {
  const { stations, completedIds, currentId, now, timeZone, surface, onSelect } = props;
  const phases = progressPhases(stations, completedIds, currentId, timeZone);
  const total = stations.length;
  const done = stations.filter((station) => completedIds.includes(station.id)).length;
  const percent = Math.round((done / total) * 100);
  const today = todayAlongJourney(stations, now) * total;
  const todayIndex = Math.min(total - 1, Math.floor(today));
  const currentIndex = stations.findIndex((station) => station.id === currentId);
  const segmentRow = useRef<HTMLDivElement>(null);
  const t = useT();

  return (
    <nav aria-label={t("progress.label")} className="flex flex-col gap-2.5">
      <div className={`flex items-baseline justify-between text-xs ${quiet[surface]}`}>
        <span>
          {t("progress.doneLead")}{" "}
          <b className={`font-mono text-sm tabular-nums ${loud[surface]}`}>{done}</b>{" "}
          {t("progress.ofTotal", { total })}
        </span>
        <span dir="ltr" className="font-mono tabular-nums">
          {percent}%
        </span>
      </div>
      <div ref={segmentRow} className="relative flex gap-2">
        {phases.map(({ phase, segments }) => (
          <div
            key={phase}
            className="flex min-w-0 flex-col"
            style={{ flexGrow: segments.length, flexBasis: 0 }}
          >
            <div className="flex gap-[3px]">
              {segments.map((segment) => (
                <button
                  key={segment.id}
                  type="button"
                  onClick={() => onSelect(segment.id)}
                  aria-label={t("progress.segment", { order: segment.order, title: segment.title })}
                  aria-current={segment.isCurrent ? "step" : undefined}
                  title={segment.title}
                  {...strideSegmentProps}
                  className="group relative flex h-8 flex-1 items-center"
                >
                  <span
                    className={`block w-full rounded-full transition-all duration-500 group-hover:scale-y-150 ${
                      segment.isCurrent
                        ? "h-3 bg-gold shadow-[0_0_12px] shadow-gold/70"
                        : `h-2 ${toneColors[surface][segment.tone]}`
                    }`}
                  />
                  {segment.order - 1 === todayIndex && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 bottom-0 w-0.5 rounded-full ${surface === "brand" ? "bg-on-brand" : "bg-ink"}`}
                      style={{ insetInlineStart: `${(today - todayIndex) * 100}%` }}
                    >
                      <span
                        className={`absolute -top-2.5 left-1/2 -translate-x-1/2 text-[11px] leading-none font-semibold whitespace-nowrap ${loud[surface]}`}
                      >
                        {t("progress.today")}
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>
            <span className={`truncate text-xs ${quiet[surface]}`}>{phase}</span>
          </div>
        ))}
        <StrideTrail rowRef={segmentRow} currentIndex={currentIndex} />
      </div>
    </nav>
  );
}
