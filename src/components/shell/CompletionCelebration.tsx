// Plays the station's celebration the moment the graduate finishes it (by the button, or as
// the judge tour moves on): small on ordinary days, biggest on ceremony day. Requirement: a
// celebration on finishing each station; features 8 and 19.
// Owner: stream 3 (app shell and cards).
"use client";

import { useState } from "react";
import { Celebration } from "@/components/moments/Celebration";
import { getJourneyData } from "@/data";
import { formatInZone } from "@/lib/time-zone";

interface CompletionCelebrationProps {
  completedIds: string[];
  now: number;
}

export function CompletionCelebration({ completedIds, now }: CompletionCelebrationProps) {
  const { meta } = getJourneyData();
  const [known, setKnown] = useState(completedIds);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  // A station that was not finished on the last render has just been finished.
  if (completedIds !== known) {
    const finished = completedIds.find((id) => !known.includes(id));
    setKnown(completedIds);
    if (finished) setCelebrating(finished);
  }

  if (!celebrating) return null;
  const dayOf = (moment: number) => formatInZone(moment, meta.timeZone, { dateStyle: "short" });
  return (
    <Celebration
      key={celebrating}
      stationId={celebrating}
      isCeremonyDay={dayOf(now) === dayOf(meta.ceremonyStartsAt)}
      finishedByGraduate
    />
  );
}
