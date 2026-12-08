// The top of a station card: where it sits in the journey, its status, the station's question,
// the graduate's name and college, the 3D object and the read-aloud button, in Arabic and
// English. The object has its own box at the card's end edge; the text flows beside it and
// then under it, so nothing ever sits on top of the object. The title's words rise out of a
// mask as the card arrives. Features 4, 7, 40 (slot), 43 and 48.
// Owner: stream 3 (app shell and cards).
"use client";

import { motion, type MotionValue } from "motion/react";
import { ChapterReplayButton } from "@/components/chapters/ChapterReplayButton";
import { MaskTitle } from "@/components/motion/MaskTitle";
import type { College } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import { useLanguage, useT } from "@/i18n/use-t";
import { CardObject } from "@/three/objects/CardObject";
import { statusLabel } from "./card-text";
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
  /** False on devices without WebGL, where no object is drawn and no box is kept for it. */
  hasObject: boolean;
  /** How far the 3D object floats inside its box with the page's scroll (use-card-parallax.ts). */
  objectY: MotionValue<number>;
}

export function CardHeader(props: CardHeaderProps) {
  const { station, stationCount, personName, college, speechText, timeZone } = props;
  const t = useT();
  const language = useLanguage();
  return (
    <header className="flow-root">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-quiet tabular-nums">
          {t("cards.stationOfTotal", {
            order: station.order,
            total: stationCount,
            phase: station.phase,
          })}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusStyles[station.status]}`}
        >
          {statusLabel(station.status, language)}
        </span>
        {station.isToday && (
          <span className="rounded-full border border-gold/60 bg-gold/10 px-2.5 py-0.5 text-xs font-bold text-gold-ink">
            {t("cards.todayStation")}
          </span>
        )}
        <UpdatedBadge changes={props.changes} timeZone={timeZone} onSeen={props.onChangesSeen} />
      </div>

      {props.hasObject && (
        <div className="float-end ms-3 mb-2 size-28 sm:ms-6 sm:size-36 lg:size-40">
          <motion.div style={{ y: props.objectY }} className="size-full">
            <CardObject stationId={station.id} />
          </motion.div>
        </div>
      )}
      <h2
        id={`station-${station.id}`}
        className="text-3xl leading-tight font-bold text-pretty sm:text-4xl"
      >
        <MaskTitle text={station.title} delay={0.1} />
      </h2>
      <p className="mt-1.5 text-lg text-pretty text-ink-quiet">{station.question}</p>
      <p className="mt-3 flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full ring-1 ring-ink/40"
          style={{ background: college?.color ?? "var(--gold)" }}
        />
        <span>
          <span className="font-semibold">{personName}</span>
          {college && <span className="text-ink-quiet"> · {college.name}</span>}
        </span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ReadAloudButton text={speechText} />
        <ChapterReplayButton stationId={station.id} />
      </div>
    </header>
  );
}
