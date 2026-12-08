// The crowd curve at the gates on ceremony day: one bar per arrival slot (its share of all
// visitors, from crowd.json), the advised slot in gold. Hover or tap a bar for its numbers.
// Its words and times are in Arabic or English.
// Feature 49 (view). Owner: stream 7 (campus, buses and exit).
"use client";

import type { ArrivalAdvice } from "@/contracts/engine";
import { localeOf } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";

export const crowdWords: Record<ArrivalAdvice["crowdLevel"], MessageKey> = {
  low: "exit.crowdLow",
  medium: "exit.crowdMedium",
  high: "exit.crowdHigh",
};

interface ArrivalCurveProps {
  slots: { time: string; share: number }[];
  options: ArrivalAdvice[];
  advisedIndex: number;
  timeZone: string;
}

const barWidth = 26;
const gap = 14;
const plotHeight = 70;

export function ArrivalCurve({ slots, options, advisedIndex, timeZone }: ArrivalCurveProps) {
  const language = useLanguage();
  const t = useT();
  const tallest = Math.max(...slots.map((slot) => slot.share), 0.01);
  const width = slots.length * (barWidth + gap);
  const until = (index: number) =>
    formatInZone(options[index].arriveBy, timeZone, { timeStyle: "short" }, localeOf(language));
  const percentOf = (share: number) => Math.round(share * 100);
  const summary = slots
    .map((slot) => t("exit.slotShare", { time: slot.time, share: percentOf(slot.share) }))
    .join(t("exit.listSeparator"));

  return (
    <svg
      role="img"
      aria-label={t("exit.arrivalCurve", { summary })}
      viewBox={`0 0 ${width} ${plotHeight + 22}`}
      className="h-28 w-full max-w-sm"
    >
      <line x1={0} x2={width} y1={plotHeight} y2={plotHeight} stroke="var(--line)" />
      {slots.map((slot, index) => {
        const height = Math.max((slot.share / tallest) * (plotHeight - 6), 2);
        const x = index * (barWidth + gap) + gap / 2;
        const isAdvised = index === advisedIndex;
        return (
          <g key={slot.time}>
            <title>
              {t("exit.slotDetail", {
                from: slot.time,
                until: until(index),
                crowd: t(crowdWords[options[index].crowdLevel]),
                share: percentOf(slot.share),
              })}
            </title>
            <rect
              x={x - gap / 2}
              y={0}
              width={barWidth + gap}
              height={plotHeight}
              fill="transparent"
            />
            <rect
              x={x}
              y={plotHeight - height}
              width={barWidth}
              height={height}
              rx={4}
              fill={isAdvised ? "var(--brand)" : "var(--ink-quiet)"}
              opacity={isAdvised ? 1 : 0.55}
            />
            <text
              x={x + barWidth / 2}
              y={plotHeight + 15}
              fontSize={11}
              textAnchor="middle"
              fill="var(--ink-quiet)"
            >
              {slot.time}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
