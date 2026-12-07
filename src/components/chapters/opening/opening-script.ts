// The script of "the stadium finds you", the opening the first time the journey opens: when
// each floodlight switches on, when the show starts, where the camera flies and the path the
// follow spot sweeps before it stops on the graduate's own chair. Plain math, no React and no
// 3D objects, so the picture, the sound and the words all keep to the same clock.
// Feature 34 (the opening). Owner: stream 8 (chapters and card objects).
import type { Vec3 } from "@/contracts/scene";

/** Seconds from the start of the show. */
export const openingCues = {
  /** The four floodlight masts switch on one after another. */
  mastsOn: [1.0, 1.6, 2.2, 2.8],
  /** Stage screens, light beams and the crowd come alive. */
  showOn: 3.3,
  /** The camera leaves the wide shot and dives toward the field. */
  diveStart: 3.6,
  /** The follow spot starts looking for the graduate. */
  sweepStart: 4.6,
  /** The spot stops on the chair: name on the screens, cheer, voice. */
  seatFound: 8.4,
  /** The camera has landed over the chair; from here the person may turn it. */
  diveEnd: 8.8,
  /** The show is over; the journey can take over. */
  end: 12.5,
} as const;

/** How lit the stadium is: each level from 0 to 1, as the world's lighting takes it. */
export interface ShowLighting {
  night: number;
  show: number;
  crowd: number;
}

/**
 * The floodlights come on in four steps, then the show. Night never drops to zero, so the
 * floodlights' own spotlights exist from the first frame and the scene never recompiles
 * mid-show.
 */
export function lightingAt(seconds: number): ShowLighting {
  const mastsLit = openingCues.mastsOn.filter((cue) => seconds >= cue).length;
  return {
    night: Math.max(0.02, mastsLit / openingCues.mastsOn.length),
    show: seconds >= openingCues.showOn ? 1 : 0,
    crowd: 1,
  };
}

/**
 * How much of the sky's own light (moon and glow) reaches the stadium: very little in the
 * dark first second, a step more with each mast, all of it once the floodlights are on.
 */
export function skyLightAt(seconds: number): number {
  const mastsLit = openingCues.mastsOn.filter((cue) => seconds >= cue).length;
  return 0.12 + (0.88 * mastsLit) / openingCues.mastsOn.length;
}

/** Every moment the lights, words or markers change, in order: the screen updates only then. */
export const showCues: number[] = [
  ...openingCues.mastsOn,
  openingCues.showOn,
  openingCues.sweepStart,
  openingCues.seatFound,
  openingCues.diveEnd,
  openingCues.end,
];

const easeInOut = (progress: number) =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const mixVec = (from: Vec3, to: Vec3, amount: number): Vec3 => [
  mix(from[0], to[0], amount),
  mix(from[1], to[1], amount),
  mix(from[2], to[2], amount),
];

/** A point on the smooth curve through the points (Catmull-Rom), with progress from 0 to 1. */
function curvePoint(points: Vec3[], progress: number): Vec3 {
  const segments = points.length - 1;
  const scaled = clamp01(progress) * segments;
  const index = Math.min(Math.floor(scaled), segments - 1);
  const local = scaled - index;
  const p0 = points[Math.max(index - 1, 0)];
  const p1 = points[index];
  const p2 = points[index + 1];
  const p3 = points[Math.min(index + 2, segments)];
  const axis = (k: 0 | 1 | 2) =>
    0.5 *
    (2 * p1[k] +
      (-p0[k] + p2[k]) * local +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * local ** 2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * local ** 3);
  return [axis(0), axis(1), axis(2)];
}

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

/**
 * The four camera poses: far above in the dark, the wide shot of the lit stadium, high over
 * the field, then just behind and above the chair looking past it to the stage. On a narrow
 * (portrait) screen the wide shots step back so the whole bowl still fits.
 */
export function cameraPoses(seat: [number, number], aspect: number): CameraPose[] {
  const [x, z] = seat;
  const widen = Math.max(1, 0.8 / Math.max(aspect, 0.3));
  const nearWiden = Math.sqrt(widen);
  return [
    { position: [260 * widen, 230 * widen, 300 * widen], target: [0, 0, 0] },
    { position: [160 * widen, 120 * widen, 160 * widen], target: [0, 0, 0] },
    { position: [x + 62 * nearWiden, 52 * nearWiden, z + 46 * nearWiden], target: [x - 6, 0, z] },
    { position: [x + 20 * nearWiden, 12 * nearWiden, z + 9 * nearWiden], target: [x - 24, 2, z] },
  ];
}

/** Where the camera is at a moment of the show; it rests on the last pose once landed. */
export function cameraAt(seconds: number, poses: CameraPose[]): CameraPose {
  const [dark, wide, high, close] = poses;
  const { showOn, diveStart, diveEnd } = openingCues;
  if (seconds < diveStart) {
    const amount = easeInOut(clamp01(seconds / showOn));
    return {
      position: mixVec(dark.position, wide.position, amount),
      target: wide.target,
    };
  }
  const amount = easeInOut(clamp01((seconds - diveStart) / (diveEnd - diveStart)));
  return {
    position: curvePoint([wide.position, high.position, close.position], amount),
    target: curvePoint([wide.target, high.target, close.target], amount),
  };
}

/**
 * The follow spot's path on the field: from the front of the stage, across the far side,
 * back across the near side, a little past the chair, then onto it.
 */
export function spotPath(seat: [number, number], stageFrontX: number): [number, number][] {
  const [x, z] = seat;
  const side = z >= 0 ? 1 : -1;
  return [
    [stageFrontX + 6, 0],
    [-4, -side * 24],
    [32, -side * 6],
    [x + 9, z + side * 5],
    [x, z],
  ];
}

/** Where the spot points at a moment, and how bright it is (0 off, 1 full). */
export function spotAt(
  seconds: number,
  path: [number, number][],
): { point: [number, number]; brightness: number } {
  const { sweepStart, seatFound } = openingCues;
  const brightness = clamp01((seconds - (sweepStart - 0.4)) / 0.4);
  const amount = easeInOut(clamp01((seconds - sweepStart) / (seatFound - sweepStart)));
  const points = path.map(([px, pz]): Vec3 => [px, 0, pz]);
  const [px, , pz] = curvePoint(points, amount);
  return { point: [px, pz], brightness };
}
