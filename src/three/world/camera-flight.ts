// The path of a camera flight between two views, shaped like the presentation's camera: it
// speeds up, cruises and slows down evenly, swings around the scene the short way, zooms on a
// log scale so a dive from the whole stadium to one seat feels even, and on long trips pulls
// back and looks down a little at mid-flight so you see where you are going.
// Pure math: no three.js and no React. Features 11 and 12 (smooth flights between views).
// Owner: stream 5 (3D stadium and world); the curve comes from the motion thread.
import { flightEase } from "@/components/motion/motion-curves";

type Vec3 = [number, number, number];

export interface LookAt {
  position: Vec3;
  target: Vec3;
  fov: number;
}

/** Where the camera sits around its target: distance, angle from straight up, and turn. */
interface Orbit {
  radius: number;
  polar: number;
  azimuth: number;
}

export interface FlightPlan {
  from: LookAt;
  to: LookAt;
  fromOrbit: Orbit;
  toOrbit: Orbit;
  /** The short way around, in radians. */
  turn: number;
  /** How far the camera pulls back at mid-flight, as a share of its distance. */
  pullBack: number;
  /** How much higher it looks down from at mid-flight, in radians. */
  lift: number;
  /** Seconds. */
  duration: number;
}

/** A trip this long (meters) or longer gets the full pull-back and lift. */
const longTrip = 250;
const fullPullBack = 0.38;
const fullLift = (9 * Math.PI) / 180;
const shortestPolar = 0.05;

const lerp = (from: number, to: number, share: number) => from + (to - from) * share;
const clampShare = (value: number) => Math.min(1, Math.max(0, value));
const difference = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const distance = (a: Vec3, b: Vec3) => Math.hypot(...difference(a, b));

function toOrbit(offset: Vec3): Orbit {
  const radius = Math.max(Math.hypot(...offset), 1e-6);
  return {
    radius,
    polar: Math.acos(Math.min(1, Math.max(-1, offset[1] / radius))),
    azimuth: Math.atan2(offset[0], offset[2]),
  };
}

function fromOrbit({ radius, polar, azimuth }: Orbit): Vec3 {
  const across = Math.sin(polar) * radius;
  return [across * Math.sin(azimuth), Math.cos(polar) * radius, across * Math.cos(azimuth)];
}

/** The signed angle from one heading to another, the short way round. */
export function shortTurn(from: number, to: number): number {
  const full = 2 * Math.PI;
  const turn = (((to - from) % full) + full) % full;
  return turn > Math.PI ? turn - full : turn;
}

export function planFlight(from: LookAt, to: LookAt): FlightPlan {
  const fromOrbitNow = toOrbit(difference(from.position, from.target));
  const toOrbitNow = toOrbit(difference(to.position, to.target));
  const trip = distance(from.target, to.target) + Math.abs(fromOrbitNow.radius - toOrbitNow.radius);
  const tripShare = clampShare(trip / longTrip);
  return {
    from,
    to,
    fromOrbit: fromOrbitNow,
    toOrbit: toOrbitNow,
    turn: shortTurn(fromOrbitNow.azimuth, toOrbitNow.azimuth),
    pullBack: fullPullBack * tripShare,
    lift: fullLift * tripShare,
    duration: 0.65 + 0.35 * tripShare,
  };
}

/** Where the camera is at this share of the flight (0 to 1). */
export function flightFrame(plan: FlightPlan, progress: number): LookAt {
  const eased = flightEase(clampShare(progress));
  const arc = Math.sin(Math.PI * eased);
  const { from, to, fromOrbit: start, toOrbit: end } = plan;
  const target: Vec3 = [0, 1, 2].map((axis) =>
    lerp(from.target[axis], to.target[axis], eased),
  ) as Vec3;
  const orbit: Orbit = {
    radius:
      Math.exp(lerp(Math.log(start.radius), Math.log(end.radius), eased)) *
      (1 + plan.pullBack * arc),
    polar: Math.max(shortestPolar, lerp(start.polar, end.polar, eased) - plan.lift * arc),
    azimuth: start.azimuth + plan.turn * eased,
  };
  const offset = fromOrbit(orbit);
  return {
    position: [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]],
    target,
    fov: lerp(from.fov, to.fov, eased),
  };
}
