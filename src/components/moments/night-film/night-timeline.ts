// The night film's timeline: an establishing shot over the whole night, then for each shot a
// camera flight followed by a hold while the graduate walks or rides that stretch, then a
// pull-back that shows the whole route at once. Given a moment of the film it says which
// shot is on, where the camera is, how far along the path the graduate is and what the
// night's clock reads. Plain TypeScript, unit tested. Owner: stream 4 (moments).
import {
  cameraBetween,
  flightMs,
  type BlueprintCamera,
} from "@/components/blueprint/blueprint-camera";

export const introMs = 2600;
export const holdMs = 4400;
export const finaleMs = 4000;

interface Part {
  startsAt: number;
  flight: number;
  hold: number;
}

export interface NightTimeline {
  /** Cameras in order: the establishing shot, one per shot, then the whole route. */
  cameras: BlueprintCamera[];
  /** The night's clock at each camera. */
  clocks: number[];
  parts: Part[];
  totalMs: number;
  /** Reduced motion: the camera cuts instead of flying, and each walk shows whole at once. */
  calm: boolean;
}

export interface NightFrame {
  /** -1 during the establishing shot, then the shot's index; shots.length for the finale. */
  shotIndex: number;
  camera: BlueprintCamera;
  /** How much of the current shot's path the graduate has covered, 0 to 1. */
  walked: number;
  clock: number;
}

export function buildTimeline(
  cameras: BlueprintCamera[],
  clocks: number[],
  calm = false,
): NightTimeline {
  let startsAt = 0;
  const parts = cameras.map((camera, index) => {
    const isFirst = index === 0;
    const isLast = index === cameras.length - 1;
    const flight = isFirst || calm ? 0 : Math.max(1400, flightMs(cameras[index - 1], camera));
    const hold = isFirst ? introMs : isLast ? finaleMs : holdMs;
    const part = { startsAt, flight, hold };
    startsAt += flight + hold;
    return part;
  });
  return { cameras, clocks, parts, totalMs: startsAt, calm };
}

/** The frame at `ms` into the film (clamped to its length). */
export function frameAt(timeline: NightTimeline, ms: number): NightFrame {
  const { cameras, clocks, parts, totalMs, calm } = timeline;
  const time = Math.min(Math.max(0, ms), totalMs);
  const index = Math.max(
    0,
    parts.findLastIndex((part) => part.startsAt <= time),
  );
  const { startsAt, flight, hold } = parts[index];
  const local = time - startsAt;
  const flying = flight > 0 && local < flight;
  const flightShare = flying ? local / flight : 1;
  const previousClock = clocks[Math.max(0, index - 1)];
  return {
    shotIndex: index - 1,
    camera: flying
      ? cameraBetween(cameras[index - 1], cameras[index], flightShare)
      : cameras[index],
    walked: flying ? 0 : calm ? 1 : Math.min(1, (local - flight) / (hold * 0.8)),
    clock: previousClock + (clocks[index] - previousClock) * flightShare,
  };
}

/** When a shot's flight starts, for jumping straight to it. */
export function shotStartsAt(timeline: NightTimeline, shotIndex: number): number {
  return timeline.parts[shotIndex + 1]?.startsAt ?? 0;
}
