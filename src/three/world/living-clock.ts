// The living clock: turns a moment into how the 3D world looks. The sky color and sunlight
// follow the real sun over the stadium; the show (stage, beams) runs during the ceremony and
// dimly at the rehearsal; the stands fill from guest reception to the start. Light mode uses the
// daylight look: the ceremony day's afternoon sun with the show and stands as they are now.
// Plain functions, no React. Feature 44. Owner: stream 5 (3D stadium and world).
import { Color } from "three";
import type { JourneyMeta } from "@/contracts/domain";
import { directionInFrame, sunPosition } from "./sun-position";
import type { WorldLighting } from "./world-settings";

export interface LivingLook {
  lighting: WorldLighting;
  sky: { zenith: string; horizon: string; fog: string };
  /** The sun by day, the floodlights' overall glow by night. */
  keyLight: { direction: [number, number, number]; intensity: number; color: string };
  ambient: number;
  /** Light bouncing up from the ground: warm sand by day, deep blue by night. */
  groundBounce: string;
}

interface Place {
  latitude: number;
  longitude: number;
  /** Compass bearing of the frame's +x axis (data/campus.json). */
  frameBearingDeg: number;
}

const minute = 60_000;
/**
 * Guests are received three hours before the start (5 PM for an 8 PM ceremony); cars enter the
 * campus an hour earlier, but the stands only fill once reception opens.
 */
const guestReceptionMinutes = 180;
const ceremonyMinutes = 150;
/** Light mode's sun: five hours before the start (3 PM for an 8 PM ceremony). */
const daylightLeadMinutes = 300;

const palettes = {
  day: { zenith: "#3d7bd1", horizon: "#bcd6ee", fog: "#a9c3dc" },
  dusk: { zenith: "#2c3d78", horizon: "#f08a4b", fog: "#6d5a6e" },
  night: { zenith: "#050a1c", horizon: "#1c2752", fog: "#121a38" },
};

export function livingLook(now: number, meta: JourneyMeta, place: Place): LivingLook {
  const sun = sunPosition(now, place.latitude, place.longitude);
  const elevation = sun.elevationDeg;
  const night = clamp01((8 - elevation) / 16);
  const sky = skyAt(elevation);
  const keyLight =
    elevation > 0
      ? {
          direction: directionInFrame(sun.bearingDeg, elevation, place.frameBearingDeg),
          intensity: 0.6 + 2.2 * Math.sin((elevation * Math.PI) / 180),
          color: elevation < 12 ? "#ffc58a" : "#fff4e2",
        }
      : {
          // After dark the stadium's own floodlights are the main light: warm, from high up.
          direction: directionInFrame(150, 55, place.frameBearingDeg),
          intensity: 0.7,
          color: "#ffe9c9",
        };
  return {
    lighting: { night, show: showLevel(now, meta), crowd: crowdLevel(now, meta) },
    sky,
    keyLight,
    ambient: 0.55 + 2.2 * (1 - night),
    groundBounce: `#${new Color("#a89878").lerp(new Color("#1d1a2e"), night).getHexString()}`,
  };
}

/** Light mode's look: the ceremony day's afternoon sun and sky, with the stage show and the
 *  stands as they are at `now`, so the ceremony stays set up in clear daylight. */
export function daylightLook(now: number, meta: JourneyMeta, place: Place): LivingLook {
  const afternoon = meta.ceremonyStartsAt - daylightLeadMinutes * minute;
  const look = livingLook(afternoon, meta, place);
  const { show, crowd } = livingLook(now, meta, place).lighting;
  return { ...look, lighting: { night: 0, show, crowd } };
}

/** 1 while the ceremony runs, half at the rehearsal, with 20-minute fades. */
export function showLevel(now: number, meta: JourneyMeta): number {
  const start = meta.ceremonyStartsAt;
  const ceremony = window01(
    now,
    start - 30 * minute,
    start + ceremonyMinutes * minute,
    20 * minute,
  );
  const rehearsal = window01(now, meta.rehearsal.startsAt, meta.rehearsal.endsAt, 20 * minute);
  return Math.max(ceremony, rehearsal * 0.5);
}

/** How full the stands are: filling from guest reception to the start, emptying after. */
export function crowdLevel(now: number, meta: JourneyMeta): number {
  const start = meta.ceremonyStartsAt;
  const opens = start - guestReceptionMinutes * minute;
  const ends = start + ceremonyMinutes * minute;
  if (now < opens || now > ends + 60 * minute) return 0;
  if (now < start) return (now - opens) / (start - opens);
  if (now <= ends) return 1;
  return 1 - (now - ends) / (60 * minute);
}

function skyAt(elevation: number): LivingLook["sky"] {
  const toward = elevation >= 0 ? palettes.day : palettes.night;
  const amount = clamp01(Math.abs(elevation) / 10);
  const mix = (key: keyof typeof palettes.day) =>
    `#${new Color(palettes.dusk[key]).lerp(new Color(toward[key]), amount).getHexString()}`;
  return { zenith: mix("zenith"), horizon: mix("horizon"), fog: mix("fog") };
}

/** 1 inside [from, to], fading linearly over `fade` on both sides. */
function window01(now: number, from: number, to: number, fade: number): number {
  if (now >= from && now <= to) return 1;
  const distance = now < from ? from - now : now - to;
  return clamp01(1 - distance / fade);
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
