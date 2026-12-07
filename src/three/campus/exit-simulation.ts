// The exit crowd simulation (feature 23): everyone leaving the stadium as walkers who go
// from their exit to the family meeting point, pause for photos, walk on to the bus stop and
// queue for a bus. Two ways to leave: all at once, or in the engine's college waves.
// Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { getExitWaves, photoMinutes, type ExitWave } from "@/components/exit/exit-waves";
import type { ExitPlan } from "@/components/exit/plan-types";
import { pathLength } from "./ground-geometry";

export type ExitMode = "waves" | "all-at-once";

/** Model estimates, not organizer data: walking pace, and how long a crowd takes to squeeze
 *  through one exit when everybody leaves together (the photo stop is in exit-waves). */
export const walkingMetersPerSecond = 1.2;
const squeezeMinutes = 12;
export const minute = 60_000;

export interface ExitWalker {
  path: GroundPoint[];
  /** Distance along the path to the meeting point, where the walker stops for photos. */
  meetingDistance: number;
  length: number;
  collegeCode: string;
  stopId: string;
  leaveAt: number;
  reachStopAt: number;
  boardAt: number;
}

export interface ExitSimulation {
  walkers: ExitWalker[];
  startsAt: number;
  endsAt: number;
  longestWaitMinutes: number;
}

function walkPathOf(plan: ExitPlan, stop: GroundPoint | null): GroundPoint[] {
  if (plan.walkPath.length >= 2) return plan.walkPath;
  return [plan.exitPosition, plan.meetingPoint.position, ...(stop ? [stop] : [])];
}

function distanceTo(path: GroundPoint[], target: GroundPoint): number {
  let nearest = 0;
  path.forEach((point, index) => {
    const isCloser =
      Math.hypot(point[0] - target[0], point[1] - target[1]) <
      Math.hypot(path[nearest][0] - target[0], path[nearest][1] - target[1]);
    if (isCloser) nearest = index;
  });
  return pathLength(path.slice(0, nearest + 1));
}

/** Leaving times for count walkers in a wave: a steady stream through the exit. */
function leavingTimes(start: number, spreadMs: number, count: number): number[] {
  return Array.from({ length: count }, (_, index) => start + ((index + 0.5) / count) * spreadMs);
}

/** First come, first served at each stop; the buses clear a stop's whole crowd in the
 *  transfer time the organizers measured (crowd.json exit.transferMinutes). */
function boardBuses(walkers: ExitWalker[], transferMs: number) {
  const byStop = new Map<string, ExitWalker[]>();
  for (const walker of walkers)
    byStop.set(walker.stopId, [...(byStop.get(walker.stopId) ?? []), walker]);
  for (const queue of byStop.values()) {
    const msPerWalker = transferMs / queue.length;
    let busFreeAt = -Infinity;
    for (const walker of queue.sort((a, b) => a.reachStopAt - b.reachStopAt)) {
      walker.boardAt = Math.max(walker.reachStopAt, busFreeAt);
      busFreeAt = walker.boardAt + msPerWalker;
    }
  }
}

export function buildExitSimulation(
  data: JourneyData,
  mode: ExitMode,
  peoplePerWalker: number,
): ExitSimulation | null {
  const wavesByExit = getExitWaves(data);
  const allWaves = [...wavesByExit.values()].flat();
  if (allWaves.length === 0 || data.campus.exitPlans.length === 0) return null;
  const firstLeaveAt = Math.min(...allWaves.map((wave) => wave.leaveAt));
  const totalGraduates = allWaves.reduce((sum, wave) => sum + wave.graduates, 0);
  const stops = data.busLines.lines.flatMap((line) => line.stops);
  const walkers: ExitWalker[] = [];

  for (const plan of data.campus.exitPlans) {
    const waves: ExitWave[] = wavesByExit.get(plan.exitName) ?? [];
    const stop = stops.find((candidate) => candidate.id === plan.busStopId)?.position ?? null;
    const path = walkPathOf(plan, stop);
    const length = pathLength(path);
    const meetingDistance = distanceTo(path, plan.meetingPoint.position);
    waves.forEach((wave, index) => {
      const people = (data.crowd.visitors * wave.graduates) / totalGraduates;
      const count = Math.max(1, Math.round(people / peoplePerWalker));
      const nextLeaveAt = waves[index + 1]?.leaveAt ?? wave.leaveAt + squeezeMinutes * minute;
      const times =
        mode === "waves"
          ? leavingTimes(wave.leaveAt, Math.max(nextLeaveAt - wave.leaveAt, minute), count)
          : leavingTimes(firstLeaveAt, squeezeMinutes * minute, count);
      for (const leaveAt of times) {
        const walkMs = (length / walkingMetersPerSecond) * 1000;
        const reachStopAt = leaveAt + walkMs + photoMinutes * minute;
        walkers.push({
          path,
          meetingDistance,
          length,
          collegeCode: wave.collegeCode,
          stopId: plan.busStopId,
          leaveAt,
          reachStopAt,
          boardAt: reachStopAt,
        });
      }
    });
  }

  boardBuses(walkers, data.crowd.exit.transferMinutes * minute);
  // In arrival order, so the first to reach a stop stands at the middle of its queue.
  walkers.sort((a, b) => a.reachStopAt - b.reachStopAt);
  const longestWaitMs = Math.max(...walkers.map((walker) => walker.boardAt - walker.reachStopAt));
  return {
    walkers,
    startsAt: firstLeaveAt,
    endsAt: Math.max(...walkers.map((walker) => walker.boardAt)) + 5 * minute,
    longestWaitMinutes: Math.round(longestWaitMs / minute),
  };
}
