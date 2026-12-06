// The crowd curve at the gates on ceremony day: one bar per arrival slot (its share of all
// visitors, from crowd.json), the advised slot in gold. Hover or tap a bar for its numbers.
// Feature 49 (view). Owner: stream 7 (campus, buses and exit).
import type { ArrivalAdvice } from "@/contracts/engine";
import { formatInZone } from "@/lib/time-zone";

export const crowdWords: Record<ArrivalAdvice["crowdLevel"], string> = {
  low: "ازدحام خفيف",
  medium: "ازدحام متوسط",
  high: "ازدحام شديد",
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
  const tallest = Math.max(...slots.map((slot) => slot.share), 0.01);
  const width = slots.length * (barWidth + gap);
  const until = (index: number) =>
    formatInZone(options[index].arriveBy, timeZone, { timeStyle: "short" });
  const summary = slots.map((slot) => `${slot.time}: ${Math.round(slot.share * 100)}٪`).join("، ");

  return (
    <svg
      role="img"
      aria-label={`نسبة الزوار الواصلين في كل فترة: ${summary}`}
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
            <title>{`${slot.time} حتى ${until(index)}: ${crowdWords[options[index].crowdLevel]}، ${Math.round(slot.share * 100)}٪ من الزوار`}</title>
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
              fill={isAdvised ? "var(--gold)" : "var(--text-quiet)"}
              opacity={isAdvised ? 1 : 0.55}
            />
            <text
              x={x + barWidth / 2}
              y={plotHeight + 15}
              fontSize={10}
              textAnchor="middle"
              fill="var(--text-quiet)"
            >
              {slot.time}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
