// The journey progress bar's plan: one segment per station, grouped by phase, each with its
// state (finished, the one on screen, needed now, open, later, over), and where "today" falls
// along the journey. Plain TypeScript, unit tested. Requirement: show progress clearly;
// features 4 and 28. Owner: stream 3 (app shell and cards).
import type { StationView } from "@/contracts/engine";
import { describeStation, groupByPhase, type StationTone } from "@/components/shell/station-status";

export interface ProgressSegment {
  id: string;
  order: number;
  title: string;
  tone: StationTone;
  /** The station on screen right now. */
  isCurrent: boolean;
}

export interface ProgressPhase {
  phase: string;
  segments: ProgressSegment[];
}

export function progressPhases(
  stations: StationView[],
  completedIds: string[],
  currentId: string | null,
  timeZone: string,
): ProgressPhase[] {
  return groupByPhase(stations).map(({ phase, stations: inPhase }) => ({
    phase,
    segments: inPhase.map((station) => ({
      id: station.id,
      order: station.order,
      title: station.title,
      tone: describeStation(station, completedIds.includes(station.id), timeZone).tone,
      isCurrent: station.id === currentId,
    })),
  }));
}

/**
 * Where today falls along the journey, from 0 (before the first station opens) to 1 (the last
 * station has closed): at the start of the station that opened most recently, moving toward
 * the next opening (or, for the last station, its close).
 */
export function todayAlongJourney(stations: StationView[], now: number): number {
  const ordered = [...stations].sort((a, b) => a.order - b.order);
  let index = -1;
  ordered.forEach((station, at) => {
    if (station.opensAt <= now) index = at;
  });
  if (index < 0) return 0;
  const opened = ordered[index].opensAt;
  const isLast = index === ordered.length - 1;
  const until = Math.max(isLast ? ordered[index].closesAt : ordered[index + 1].opensAt, opened + 1);
  const toward = Math.min(1, Math.max(0, (now - opened) / (until - opened)));
  return (index + toward) / ordered.length;
}
