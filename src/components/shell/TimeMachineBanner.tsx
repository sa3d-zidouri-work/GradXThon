// A strip across the top while the time machine is on, so nobody mistakes a simulated day for
// today, with one tap back to the real clock. Feature 3. Owner: stream 3 (app shell and cards).
"use client";

import { formatInZone } from "@/lib/time-zone";
import { useJourneyStore } from "@/state/journey-store";
import { ClockIcon } from "./icons";

export function TimeMachineBanner({ now, timeZone }: { now: number; timeZone: string }) {
  const simulatedNow = useJourneyStore((state) => state.simulatedNow);
  const setSimulatedNow = useJourneyStore((state) => state.setSimulatedNow);
  if (simulatedNow === null) return null;

  return (
    <div
      role="status"
      className="sticky top-0 z-30 border-b border-brand/30 bg-page-deep/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm sm:px-6">
        <p className="flex min-w-0 items-center gap-2">
          <ClockIcon className="size-4 shrink-0 text-brand" />
          <span className="truncate">
            آلة الزمن:{" "}
            <b>
              {formatInZone(now, timeZone, { weekday: "long", day: "numeric", month: "long" })}،{" "}
              {formatInZone(now, timeZone, { timeStyle: "short" })}
            </b>
          </span>
        </p>
        <button
          type="button"
          onClick={() => setSimulatedNow(null)}
          className="shrink-0 rounded-full bg-brand px-3 py-1 font-bold pointer-coarse:min-h-10 text-on-brand"
        >
          العودة إلى الآن
        </button>
      </div>
    </div>
  );
}
