// The time machine: slide to any day of the journey and the whole app follows.
// Feature 3 (requirement: a date-change tool). Owner: stream 3 (app shell and cards).
"use client";

import { getJourneyData } from "@/data";
import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";

const DAY = 86_400_000;

export function TimeMachine({ now }: { now: number }) {
  const data = getJourneyData();
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  const first = Math.min(...data.stations.map((station) => station.opensAt)) - 2 * DAY;
  const last = Math.max(...data.stations.map((station) => station.closesAt));

  return (
    <section aria-label="آلة الزمن" className="flex flex-col gap-2 rounded border border-line p-3">
      <label className="flex flex-col gap-1 text-sm">
        جرّب أي يوم:{" "}
        {formatInZone(now, data.meta.timeZone, { dateStyle: "full", timeStyle: "short" })}
        <input
          type="range"
          min={first}
          max={last}
          step={30 * 60_000}
          value={Math.min(Math.max(now, first), last)}
          onChange={(event) => setSimulatedNow(Number(event.target.value))}
        />
      </label>
      {simulatedNow !== null && (
        <button className="self-start text-sm underline" onClick={() => setSimulatedNow(null)}>
          العودة إلى الوقت الحقيقي
        </button>
      )}
    </section>
  );
}
