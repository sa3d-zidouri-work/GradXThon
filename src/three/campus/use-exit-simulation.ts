// Runs the exit crowd simulation for the after station: builds both ways of leaving once,
// keeps the chosen one, and owns the clock that the crowd and the controls share.
// Feature 23. Owner: stream 7 (campus, buses and exit).
import { useMemo, useState } from "react";
import type { JourneyData } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { buildExitSimulation, type ExitMode } from "./exit-simulation";
import { SimulationClock } from "./simulation-clock";

export function useExitSimulation(data: JourneyData, tier: DeviceTier, isShown: boolean) {
  const peoplePerWalker = tier === "full" ? 8 : 20;
  const simulations = useMemo(
    () =>
      isShown
        ? {
            waves: buildExitSimulation(data, "waves", peoplePerWalker),
            "all-at-once": buildExitSimulation(data, "all-at-once", peoplePerWalker),
          }
        : null,
    [data, peoplePerWalker, isShown],
  );
  const [mode, setMode] = useState<ExitMode>("waves");
  const [clock] = useState(() => new SimulationClock());
  return { simulations, simulation: simulations?.[mode] ?? null, mode, setMode, clock };
}
