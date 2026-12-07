// The top of a station card: where it sits in the journey, its status, the station's question,
// the graduate's name and college, the 3D object (floating in depth as the page scrolls) and
// the read-aloud button. Features 4, 7, 40 (slot), 43 and 48. Owner: stream 3 (app shell and cards).
"use client";

import { motion, type MotionValue } from "motion/react";
import type { College } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import { CardObject } from "@/three/objects/CardObject";
import { statusLabels } from "./card-text";
import { ReadAloudButton } from "./ReadAloudButton";
import { UpdatedBadge } from "./UpdatedBadge";

const statusStyles: Record<StationView["status"], string> = {
  done: "bg-green/15 text-green",
  open: "bg-gold text-on-gold",
  upcoming: "bg-subtle text-ink-quiet",
};

interface CardHeaderProps {
  station: StationView;
  stationCount: number;
  personName: string;
  college: College | null;
  speechText: string;
  timeZone: string;
  changes: DataChange[];
  onChangesSeen: () => void;
  /** How far the 3D object floats and turns with the page's scroll (use-card-parallax.ts). */
  objectDepth: { objectY: MotionValue<number>; objectTurn: MotionValue<number> };
}

export function CardHeader(props: CardHeaderProps) {
  const { station, stationCount, personName, college, speechText, timeZone } = props;
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-quiet tabular-nums">
          المحطة {station.order} من {stationCount} · {station.phase}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusStyles[station.status]}`}
        >
          {statusLabels[station.status]}
        </span>
        {station.isToday && (
          <span className="rounded-full border border-gold/60 bg-gold/10 px-2.5 py-0.5 text-xs font-bold text-gold-ink">
            محطة اليوم
          </span>
        )}
        <UpdatedBadge changes={props.changes} timeZone={timeZone} onSeen={props.onChangesSeen} />
      </div>

      <div className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h2 id={`station-${station.id}`} className="text-3xl leading-tight font-bold sm:text-4xl">
            {station.title}
          </h2>
          <p className="text-lg text-ink-quiet">{station.question}</p>
        </div>
        <motion.div
          style={{ y: props.objectDepth.objectY, rotate: props.objectDepth.objectTurn }}
          className="size-28 shrink-0 empty:hidden sm:size-36"
        >
          <CardObject stationId={station.id} />
        </motion.div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full ring-1 ring-white/60"
            style={{ background: college?.color ?? "var(--gold)" }}
          />
          <span className="truncate">
            <span className="font-semibold">{personName}</span>
            {college && <span className="text-ink-quiet"> · {college.name}</span>}
          </span>
        </p>
        <ReadAloudButton text={speechText} />
      </div>
    </header>
  );
}
