// The end of a station page: "أنهيت هذه المحطة" marks it done (the progress bar fills, a
// celebration plays and the station's stamp slams down), then offers the next station.
// Requirement: a celebration on finishing each station; feature 8. Owner: stream 3 (app shell
// and cards); the stamp comes from stream 4.
"use client";

import { useState } from "react";
import { DoneStamp } from "@/components/moments/DoneStamp";
import { CheckIcon } from "@/components/shell/icons";

interface FinishStationProps {
  stationOrder: number;
  isCompleted: boolean;
  nextTitle: string | null;
  onComplete: () => void;
}

export function FinishStation({
  stationOrder,
  isCompleted,
  nextTitle,
  onComplete,
}: FinishStationProps) {
  // Each station page mounts afresh, so this tells "finished just now" from "finished before".
  const [finishedBefore] = useState(isCompleted);

  if (isCompleted) {
    return (
      <div
        role="status"
        className="flex items-center justify-between gap-3 rounded-3xl bg-green-soft p-5 font-semibold text-green"
      >
        <p className="flex items-center gap-2">
          <CheckIcon className="size-5 shrink-0" />
          أنجزت هذه المحطة{nextTitle ? `. التالية: ${nextTitle}` : ". مبروك، أكملت الرحلة!"}
        </p>
        <DoneStamp stationOrder={stationOrder} justFinished={!finishedBefore} />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onComplete}
      className="flex h-14 items-center justify-center gap-2 rounded-3xl border-2 border-green bg-card text-lg font-bold text-green transition hover:bg-green hover:text-white active:scale-[0.98]"
    >
      <CheckIcon className="size-5" />
      أنهيت هذه المحطة
    </button>
  );
}
