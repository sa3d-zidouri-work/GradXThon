// 3D contract: the shared frame, device tiers and props every scene uses, so the stadium,
// procession and campus streams can build at the same time. Owner: integration.
//
// THE STADIUM FRAME (used by every file in /data and every scene):
//   origin  = center of the football field, on the ground
//   1 unit  = 1 meter
//   +x      = along the stadium's long axis, away from the stage (stage is at negative x)
//   +z      = toward the south stands;  -z = toward the north stands (women's column side)
//   +y      = up
// campus.json frameBearingDeg gives the compass bearing of +x, for the phone compass.
import type { Graduate, Profile } from "./domain";
import type { StationView } from "./engine";

/** full = every effect; lite = fewer figures, no shadows; flat = no WebGL, use 2D and images. */
export type DeviceTier = "full" | "lite" | "flat";

/** [x, y, z] in meters, in the stadium frame. */
export type Vec3 = [number, number, number];

/** A named camera position, read from data/camera-shots.json. */
export interface CameraShot {
  id: string;
  position: Vec3;
  target: Vec3;
  fov: number;
}

/** Props every station scene receives from the station card. */
export interface StationSceneProps {
  station: StationView;
  profile: Profile;
  /** The known graduate behind the profile, when there is one. */
  graduate: Graduate | null;
  tier: DeviceTier;
  /** The current time (real or from the time machine), epoch ms. Drives the living clock. */
  now: number;
}

/** Props every station panel (the DOM part under a card) receives. */
export interface StationPanelProps {
  station: StationView;
  profile: Profile;
  graduate: Graduate | null;
  now: number;
}
