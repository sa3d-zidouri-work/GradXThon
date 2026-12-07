// The controls over the exit simulation: choose college waves or everyone at once, see the
// simulated clock, pause, and compare the longest wait for a bus both ways.
// Feature 23. Owner: stream 7 (campus, buses and exit).
"use client";

import { useEffect, useState } from "react";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import type { ExitMode, ExitSimulation } from "@/three/campus/exit-simulation";
import type { SimulationClock } from "@/three/campus/simulation-clock";
import { minutesText } from "./minutes-text";
import { screenLocale } from "./screen-locale";

const modeNames = {
  waves: "exit.modeWaves",
  "all-at-once": "exit.modeAllAtOnce",
} as const satisfies Record<ExitMode, string>;

interface ExitSimulationControlsProps {
  simulations: Record<ExitMode, ExitSimulation | null>;
  mode: ExitMode;
  onModeChange: (mode: ExitMode) => void;
  clock: SimulationClock;
  timeZone: string;
}

export function ExitSimulationControls(props: ExitSimulationControlsProps) {
  const { simulations, mode, onModeChange, clock, timeZone } = props;
  const language = useLanguage();
  const t = useT();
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
        <span className="font-bold">{t("exit.simulationTitle")}</span>
        {(Object.keys(modeNames) as ExitMode[]).map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={mode === each}
            onClick={() => onModeChange(each)}
            className={`rounded-full px-2 py-1 pointer-coarse:min-h-10 pointer-coarse:px-3 ${mode === each ? "bg-brand font-bold text-on-brand" : "border border-line"}`}
          >
            {t(modeNames[each])}
          </button>
        ))}
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={isPlaying ? t("exit.pause") : t("exit.play")}
          className="rounded-full border border-line px-2 py-1 pointer-coarse:min-h-10 pointer-coarse:px-3"
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>
        {shownMoment !== null && shownMoment > 0 && (
          <span aria-live="off" className="ms-auto tabular-nums">
            {formatInZone(shownMoment, timeZone, { timeStyle: "short" }, screenLocale(language))}
          </span>
        )}
      </div>
      <p className="text-ink-quiet">
        {t("exit.longestWait")}{" "}
        {(Object.keys(modeNames) as ExitMode[])
          .map((each) => {
            const minutes = simulations[each]?.longestWaitMinutes;
            return t("exit.waitInMode", {
              mode: t(modeNames[each]),
              minutes:
                minutes === undefined ? t("exit.unknownWait") : minutesText(language, minutes),
            });
          })
          .join(" · ")}
        {t("exit.estimatedNumbers")}
      </p>
    </div>
  );
}
