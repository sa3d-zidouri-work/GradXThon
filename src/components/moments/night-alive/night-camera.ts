// The living night's film camera: high over the whole campus while the lots fill, down to
// the bus points and gates as the crowd streams in, into the stadium as the ceremony starts,
// onto the stage at the graduate's own moment, out over the meeting plazas and back up as
// the campus empties. Each key is pinned to a moment of the engine's night clock and a place
// from the data; between keys the camera eases and slowly circles.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive".
// Owner: stream 4 (moments, sharing and offline).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import type { Vec3 } from "@/contracts/scene";
import type { NightAlive } from "./night-alive-sim";

export interface CameraKey {
  at: number;
  target: Vec3;
  /** Meters from the target. */
  distance: number;
  /** Degrees above the ground. */
  elevation: number;
  /** Degrees around the target; 0 looks from +z (south), 90 from +x (the field side). */
  azimuth: number;
}

const middle = (points: GroundPoint[]): GroundPoint => {
  const xs = points.map((point) => point[0]);
  const zs = points.map((point) => point[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
};
const lerp = (a: number, b: number, share: number) => a + (b - a) * share;
const onGround = ([x, z]: GroundPoint, y = 0): Vec3 => [x, y, z];
const mix = (a: GroundPoint, b: GroundPoint, share: number): GroundPoint => [
  lerp(a[0], b[0], share),
  lerp(a[1], b[1], share),
];

export function buildCameraKeys(data: JourneyData, night: NightAlive): CameraKey[] {
  const campusPoints = [
    ...data.parking.lots.flatMap((lot) => lot.polygon),
    ...data.busLines.lines.flatMap((line) => line.path),
  ];
  const campus = middle(campusPoints);
  const xs = campusPoints.map((point) => point[0]);
  const zs = campusPoints.map((point) => point[1]);
  const campusRadius =
    Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 2;
  const stadium: GroundPoint = [0, 0];
  const dropOffs = data.busLines.lines.flatMap((line) =>
    line.stops.slice(-1).map((stop) => stop.position),
  );
  const arrivalHub = middle([...dropOffs, ...data.seating.gates.map((gate) => gate.position)]);
  const plazas = middle(
    data.campus.exitPlans.flatMap((plan) => [plan.exitPosition, plan.meetingPoint.position]),
  );
  const at = (id: string) => night.window.marks.find((mark) => mark.id === id)?.at;
  const { from, to, night: clock } = night.window;
  const stage = data.procession.stageCrossing;

  const keys: (CameraKey | null)[] = [
    {
      at: from,
      target: onGround(campus),
      distance: campusRadius * 1.25,
      elevation: 52,
      azimuth: 30,
    },
    {
      at: lerp(clock.gatesOpenAt, clock.lastArrivalsAt, 0.4),
      target: onGround(mix(campus, stadium, 0.45)),
      distance: campusRadius * 0.85,
      elevation: 40,
      azimuth: 55,
    },
    {
      at: clock.lastArrivalsAt,
      target: onGround(arrivalHub),
      distance: 430,
      elevation: 34,
      azimuth: 80,
    },
    { at: clock.startsAt, target: onGround(stadium), distance: 240, elevation: 30, azimuth: 115 },
    {
      at: clock.processionStartsAt,
      target: onGround(stadium, 2),
      distance: 150,
      elevation: 36,
      azimuth: 140,
    },
    ...yourMomentKeys(at("your-moment"), stage),
    {
      at: clock.processionEndsAt,
      target: onGround(plazas),
      distance: 330,
      elevation: 40,
      azimuth: 40,
    },
    {
      at: lerp(clock.endsAt, clock.transferEndsAt, 0.5),
      target: onGround(mix(plazas, campus, 0.5)),
      distance: campusRadius * 0.8,
      elevation: 46,
      azimuth: 15,
    },
    { at: to, target: onGround(campus), distance: campusRadius * 1.2, elevation: 54, azimuth: -10 },
  ];
  return keys.filter((key): key is CameraKey => key !== null).sort((a, b) => a.at - b.at);
}

/** Close on the stage from the field side, just before and after the graduate crosses it. */
function yourMomentKeys(momentAt: number | undefined, stage: GroundPoint): CameraKey[] {
  if (momentAt === undefined) return [];
  return [
    {
      at: momentAt - 80_000,
      target: onGround(stage, 2),
      distance: 60,
      elevation: 18,
      azimuth: 105,
    },
    { at: momentAt + 60_000, target: onGround(stage, 2), distance: 42, elevation: 14, azimuth: 75 },
  ];
}

export interface CameraPlacement {
  position: Vec3;
  target: Vec3;
}

const smoother = (share: number) => share * share * share * (share * (share * 6 - 15) + 10);
const radians = (degrees: number) => (degrees * Math.PI) / 180;
/** The camera keeps circling slowly, even while it rests on a key. */
const circleDegreesPerHour = 14;

/** Where the film camera is at a moment; tall phone screens step back to fit the view. */
export function cameraAt(keys: CameraKey[], moment: number, aspect: number): CameraPlacement {
  const nextIndex = keys.findIndex((key) => key.at > moment);
  const end = nextIndex === -1 ? keys[keys.length - 1] : keys[nextIndex];
  const start = nextIndex <= 0 ? end : keys[nextIndex - 1];
  const progress = end.at === start.at ? 1 : (moment - start.at) / (end.at - start.at);
  const share = smoother(Math.min(Math.max(progress, 0), 1));
  const target: Vec3 = [0, 1, 2].map((axis) =>
    lerp(start.target[axis], end.target[axis], share),
  ) as Vec3;
  // Tall screens step back a little and look down a little more, so the ground fills them.
  const fit = aspect < 1 ? Math.pow(1 / aspect, 0.45) : 1;
  const tallTilt = aspect < 1 ? 8 : 0;
  const distance = Math.exp(lerp(Math.log(start.distance), Math.log(end.distance), share)) * fit;
  const elevation = radians(Math.min(lerp(start.elevation, end.elevation, share) + tallTilt, 80));
  const azimuth = radians(
    lerp(start.azimuth, end.azimuth, share) +
      ((moment - keys[0].at) / 3_600_000) * circleDegreesPerHour,
  );
  return {
    target,
    position: [
      target[0] + distance * Math.cos(elevation) * Math.sin(azimuth),
      target[1] + distance * Math.sin(elevation),
      target[2] + distance * Math.cos(elevation) * Math.cos(azimuth),
    ],
  };
}
