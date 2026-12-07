// The top of a station page: where it sits in the journey, its status, the station's question,
// the graduate's name and college, the short film (played only on tap) and read-aloud.
// Features 4, 7, 33, 43 and 48. Owner: stream 3 (app shell and cards).
"use client";

import type { College } from "@/contracts/domain";
import type { DataChange, StationView } from "@/contracts/engine";
import { StationFilm } from "@/components/chapters/StationFilm";
import { useT } from "@/i18n/use-t";
import { ReadAloudButton } from "./ReadAloudButton";
import { UpdatedBadge } from "./UpdatedBadge";

interface CardHeaderProps {
  station: StationView;
  stationCount: number;
  statusLabel: string;
  personName: string;
  college: College | null;
  speechText: string;
  timeZone: string;
  changes: DataChange[];
  onChangesSeen: () => void;
}

export function CardHeader(props: CardHeaderProps) {
  const { station, stationCount, personName, college, speechText, timeZone } = props;
  const t = useT();
  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-quiet tabular-nums">
          {t("cards.stationOfTotal", {
            order: station.order,
            total: stationCount,
            phase: station.phase,
          })}
        </span>
        <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">
          {props.statusLabel}
        </span>
        <UpdatedBadge changes={props.changes} timeZone={timeZone} onSeen={props.onChangesSeen} />
      </div>

      <div className="flex flex-col gap-1">
        <h2
          id={`station-${station.id}`}
          className="text-3xl leading-tight font-bold text-brand sm:text-4xl"
        >
          {station.title}
        </h2>
        <p className="text-lg text-ink-quiet">{station.question}</p>
      </div>

      <p className="flex min-w-0 items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: college?.color ?? "var(--brand)" }}
        />
        <span className="truncate">
          <span className="font-semibold">{personName}</span>
          {college && <span className="text-ink-quiet"> · {college.name}</span>}
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <StationFilm stationId={station.id} />
        <ReadAloudButton text={speechText} />
      </div>
    </header>
  );
}
