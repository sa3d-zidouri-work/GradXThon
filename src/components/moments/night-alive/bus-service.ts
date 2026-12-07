// The buses of the night: the fleet from crowd.json shared out over the lines of
// bus-lines.json by length, shuttling to the stadium points while visitors arrive and back
// out while everyone leaves. Between the two services they wait in a row at their stadium
// point. Plain TypeScript, no React and no 3D code.
// Part of "the whole night, alive" (features 20, 24). Owner: stream 4 (moments).
import type { JourneyData } from "@/contracts/domain";
import { minute, nightRates } from "./night-rates";
import { makeTrack, type PathTrack, placeOnTrack, type TrackSpot } from "./path-track";

export interface BusRun {
  lineId: string;
  /** From the line's first stop to its stadium point. */
  track: PathTrack;
  /** This bus's place among the buses of its line. */
  index: number;
  busesOnLine: number;
}

export interface BusService {
  runs: BusRun[];
  /** When buses shuttle: before the ceremony, then after it. */
  services: { from: number; to: number; towardStadium: boolean }[];
}

/** Meters between buses waiting in a row at the stadium point. */
const parkedGap = 15;

export function buildBusService(data: JourneyData, services: BusService["services"]): BusService {
  const lines = data.busLines.lines
    .map((line) => ({ line, track: makeTrack(line.path) }))
    .filter(({ track }) => track.length > 0);
  const totalLength = lines.reduce((sum, { track }) => sum + track.length, 0);
  const fleet = data.crowd.exit.vehicles;
  const runs = lines.flatMap(({ line, track }) => {
    const busesOnLine = Math.max(1, Math.round((fleet * track.length) / totalLength));
    return Array.from({ length: busesOnLine }, (_, index) => ({
      lineId: line.id,
      track,
      index,
      busesOnLine,
    }));
  });
  return { runs, services };
}

type LoopPart = "to-stadium" | "at-stadium" | "from-stadium" | "at-first-stop";

/** Where a bus is in its loop: out to the stadium, a wait, back, a wait. */
function placeInLoop(run: BusRun, sinceStart: number, spot: TrackSpot): LoopPart {
  const driveMs = (run.track.length / nightRates.busMetersPerSecond) * 1000;
  const layoverMs = nightRates.busLayoverMinutes * minute;
  const loopMs = 2 * (driveMs + layoverMs);
  const inLoop = (((sinceStart / loopMs + run.index / run.busesOnLine) % 1) + 1) % 1;
  const at = inLoop * loopMs;
  if (at < driveMs) {
    placeOnTrack(run.track, (at / driveMs) * run.track.length, spot);
    return "to-stadium";
  }
  if (at < driveMs + layoverMs) {
    placeOnTrack(run.track, run.track.length, spot);
    return "at-stadium";
  }
  if (at < 2 * driveMs + layoverMs) {
    const back = (at - driveMs - layoverMs) / driveMs;
    placeOnTrack(run.track, (1 - back) * run.track.length, spot);
    spot.heading += Math.PI;
    return "from-stadium";
  }
  placeOnTrack(run.track, 0, spot);
  return "at-first-stop";
}

export interface BusState {
  /** On the road (not waiting at a stop or parked). */
  moving: boolean;
  /** Carrying people: toward the stadium before the ceremony, away from it after. */
  loaded: boolean;
}

/** Writes where a bus is at `moment` into `spot` and says what it is doing. */
export function placeBus(
  service: BusService,
  run: BusRun,
  moment: number,
  spot: TrackSpot,
  state: BusState,
): void {
  const running = service.services.find(({ from, to }) => moment >= from && moment < to);
  if (!running) {
    const fromEnd = parkedGap * (run.index + 1);
    placeOnTrack(run.track, Math.max(run.track.length - fromEnd, 0), spot);
    state.moving = false;
    state.loaded = false;
    return;
  }
  const part = placeInLoop(run, moment - running.from, spot);
  state.moving = part === "to-stadium" || part === "from-stadium";
  state.loaded = part === (running.towardStadium ? "to-stadium" : "from-stadium");
}
