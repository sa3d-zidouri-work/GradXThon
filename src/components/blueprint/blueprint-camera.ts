// The blueprint camera: where it looks (meters on the ground frame), how much ground it shows,
// and its tilt and turn. Moving between stations it flies: it pulls back to travel, then
// settles on the new place, the way a presentation camera crosses a big drawing.
// Plain TypeScript (no React), so the flight is unit tested. Feature 28 (layout and motion).
// Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";

export interface BlueprintCamera {
  /** The ground point at the middle of the view, in meters. */
  x: number;
  y: number;
  /** Meters of ground across the shorter side of the view. */
  span: number;
  /** Degrees the drawing leans back (0 is flat, looking straight down). */
  tilt: number;
  /** Degrees the drawing turns on the screen. */
  spin: number;
}

interface FrameOptions {
  /** Room around the points, as a share of their size. */
  padding?: number;
  /** The closest the camera comes, in meters across. */
  minSpan?: number;
  tilt?: number;
  spin?: number;
}

/** A camera that frames every point, with room around them. */
export function frameGround(points: GroundPoint[], options: FrameOptions = {}): BlueprintCamera {
  const { padding = 0.4, minSpan = 30, tilt = 32, spin = 0 } = options;
  if (points.length === 0) return { x: 0, y: 0, span: 400, tilt, spin };
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [left, right, top, bottom] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const size = Math.max(right - left, bottom - top);
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    span: Math.max(minSpan, size * (1 + padding)),
    tilt,
    spin,
  };
}

/** Slow at both ends, fast in the middle. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** How far apart two cameras are, counted in the wider of their views. */
function travel(from: BlueprintCamera, to: BlueprintCamera): number {
  return Math.hypot(to.x - from.x, to.y - from.y) / Math.max(from.span, to.span);
}

/** Milliseconds a flight takes: short hops are quick, long trips across campus take longer. */
export function flightMs(from: BlueprintCamera, to: BlueprintCamera): number {
  const zoom = Math.abs(Math.log(to.span / from.span));
  return Math.round(Math.min(2400, 1100 + travel(from, to) * 500 + zoom * 220));
}

/**
 * The camera at a moment of the flight, t from 0 to 1. The span moves on a log scale (so a
 * zoom from campus to a seat feels even), the camera pulls back mid-way in proportion to the
 * distance, and the drawing leans a little further while it travels.
 */
export function cameraBetween(
  from: BlueprintCamera,
  to: BlueprintCamera,
  t: number,
): BlueprintCamera {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const eased = easeInOut(t);
  const arc = Math.sin(Math.PI * eased);
  const pullBack = 1 + Math.min(1.2, travel(from, to) * 0.6) * arc;
  return {
    x: lerp(from.x, to.x, eased),
    y: lerp(from.y, to.y, eased),
    span: Math.exp(lerp(Math.log(from.span), Math.log(to.span), eased)) * pullBack,
    tilt: lerp(from.tilt, to.tilt, eased) + 8 * arc,
    spin: lerp(from.spin, to.spin, eased),
  };
}

/** A tidy length for the scale bar: 1, 2 or 5 times a power of ten, about the target long. */
export function scaleBarMeters(metersPerTarget: number): number {
  const power = 10 ** Math.floor(Math.log10(metersPerTarget));
  const steps = [1, 2, 5, 10].map((step) => step * power);
  return steps.reduce((best, step) =>
    Math.abs(step - metersPerTarget) < Math.abs(best - metersPerTarget) ? step : best,
  );
}
