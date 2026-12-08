// The controls over the exit simulation: choose college waves or everyone at once, see the
// simulated clock, pause, and compare the longest wait for a bus both ways. The panel is
// solid and sits above the map's name tags; on a phone-wide map it slims down and moves
// just below the map, so no tag or crowd hides under it. In Arabic and English.
// Feature 23. Owner: stream 7 (campus, buses and exit).
"use client";

import { useEffect, useState } from "react";
import { localeOf } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { useLanguage, useT } from "@/i18n/use-t";
import { formatInZone } from "@/lib/time-zone";
import { minutesText } from "./minutes-text";
import type { ExitMode, ExitSimulation } from "@/three/campus/exit-simulation";
import type { SimulationClock } from "@/three/campus/simulation-clock";

const modeNames: Record<ExitMode, MessageKey> = {
  waves: "exit.modeWaves",
  "all-at-once": "exit.modeAllAtOnce",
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
    <div className="@container absolute inset-x-2 bottom-2 z-20 rounded-lg border border-line bg-page text-xs shadow-lg @max-md:static @max-md:rounded-none @max-md:border-x-0 @max-md:border-b-0 @max-md:shadow-none">
      <div className="flex flex-col gap-1 p-2 @max-md:p-1.5">
        <div className="flex flex-wrap items-center gap-2 @max-md:gap-1.5">
          <span className="font-bold @max-md:sr-only">{t("exit.simulationTitle")}</span>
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
              {formatInZone(shownMoment, timeZone, { timeStyle: "short" }, localeOf(language))}
            </span>
          )}
        </div>
        <p className="text-ink-quiet @max-md:text-[11px] @max-md:leading-snug">
          {t("exit.longestWait", {
            list: (Object.keys(modeNames) as ExitMode[])
              .map((each) => {
                const minutes = simulations[each]?.longestWaitMinutes;
                return t("exit.waitInMode", {
                  mode: t(modeNames[each]),
                  minutes:
                    minutes === undefined ? t("exit.unknownWait") : minutesText(language, minutes),
                });
              })
              .join(" · "),
          })}
        </p>
      </div>
    </div>
  );
}
