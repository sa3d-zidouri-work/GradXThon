// The controls over the exit simulation: choose college waves or everyone at once, see the
// simulated clock, pause, and compare the longest wait for a bus both ways.
// Feature 23. Owner: stream 7 (campus, buses and exit).
"use client";

import { useEffect, useState } from "react";
import { formatInZone } from "@/lib/time-zone";
import { arabicMinutes } from "./arabic-minutes";
import type { ExitMode, ExitSimulation } from "@/three/campus/exit-simulation";
import type { SimulationClock } from "@/three/campus/simulation-clock";

const modeNames: Record<ExitMode, string> = {
  waves: "على دفعات",
  "all-at-once": "الكل دفعة واحدة",
};

interface ExitSimulationControlsProps {
  simulations: Record<ExitMode, ExitSimulation | null>;
  mode: ExitMode;
  onModeChange: (mode: ExitMode) => void;
  clock: SimulationClock;
  timeZone: string;
}

export function ExitSimulationControls(props: ExitSimulationControlsProps) {
  const { simulations, mode, onModeChange, clock, timeZone } = props;
  const [shownMoment, setShownMoment] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setShownMoment(clock.moment), 250);
    return () => clearInterval(timer);
  }, [clock]);
  const togglePlaying = () => {
    clock.setPlaying(!isPlaying);
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="absolute inset-x-2 bottom-2 z-20 flex flex-col gap-1 rounded-lg bg-page/85 p-2 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">محاكاة الخروج:</span>
        {(Object.keys(modeNames) as ExitMode[]).map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={mode === each}
            onClick={() => onModeChange(each)}
            className={`rounded-full px-2 py-1 pointer-coarse:min-h-10 pointer-coarse:px-3 ${mode === each ? "bg-brand font-bold text-on-brand" : "border border-line"}`}
          >
            {modeNames[each]}
          </button>
        ))}
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
          className="rounded-full border border-line px-2 py-1 pointer-coarse:min-h-10 pointer-coarse:px-3"
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>
        {shownMoment !== null && shownMoment > 0 && (
          <span aria-live="off" className="ms-auto tabular-nums">
            {formatInZone(shownMoment, timeZone, { timeStyle: "short" })}
          </span>
        )}
      </div>
      <p className="text-ink-quiet">
        أطول انتظار للحافلة:{" "}
        {(Object.keys(modeNames) as ExitMode[])
          .map((each) => {
            const minutes = simulations[each]?.longestWaitMinutes;
            return `${modeNames[each]} ${minutes === undefined ? "؟" : arabicMinutes(minutes)}`;
          })
          .join(" · ")}
        . أرقام تقديرية.
      </p>
    </div>
  );
}
