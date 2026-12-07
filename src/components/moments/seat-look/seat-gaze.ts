// Where the graduate looks from their chair. It starts on the stage's big screen; on a phone
// the view then follows the phone itself (hold it up and turn around), and a drag turns the
// head on any screen. Plain math on three.js quaternions, so it is unit tested.
// Part of "look around from your seat" (features 12 and 13). Owner: stream 4 (moments).
import { Euler, Quaternion, Vector3 } from "three";
import type { Vec3 } from "@/contracts/scene";

export interface PhoneTilt {
  /** DeviceOrientationEvent angles, in degrees. */
  alpha: number;
  beta: number;
  gamma: number;
  /** How far the screen is turned (0, 90, -90 or 180), in degrees. */
  screenAngle: number;
}

/** The furthest a drag tilts the head up or down, in radians. */
const pitchLimit = (70 * Math.PI) / 180;
const toRadians = Math.PI / 180;
const ahead = new Vector3(0, 0, -1);
const screenAxis = new Vector3(0, 0, 1);
/** The camera looks out of the back of the phone, not out of its top edge. */
const outOfTheBack = new Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));

/** Turn (about the vertical) and tilt that look from the eye toward a point. */
export function gazeToward(eye: Vec3, point: Vec3): { yaw: number; pitch: number } {
  const [dx, dy, dz] = [point[0] - eye[0], point[1] - eye[1], point[2] - eye[2]];
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

/** Which way a view faces, as a turn about the vertical. */
export function yawOf(view: Quaternion): number {
  const forward = ahead.clone().applyQuaternion(view);
  return Math.atan2(-forward.x, -forward.z);
}

export function headQuaternion(yaw: number, pitch: number, out = new Quaternion()): Quaternion {
  const clamped = Math.max(-pitchLimit, Math.min(pitchLimit, pitch));
  return out.setFromEuler(new Euler(clamped, yaw, 0, "YXZ"));
}

/** The view out of the back of a phone held with these angles. */
export function phoneQuaternion(tilt: PhoneTilt, out = new Quaternion()): Quaternion {
  const { alpha, beta, gamma, screenAngle } = tilt;
  out.setFromEuler(new Euler(beta * toRadians, alpha * toRadians, -gamma * toRadians, "YXZ"));
  out.multiply(outOfTheBack);
  return out.multiply(new Quaternion().setFromAxisAngle(screenAxis, -screenAngle * toRadians));
}

/**
 * The phone's view turned so that the way the phone faced when the look began (`startTilt`)
 * becomes the way toward the stage, plus any turn from dragging.
 */
export function phoneGaze(
  tilt: PhoneTilt,
  startTilt: PhoneTilt,
  stageYaw: number,
  dragYaw: number,
  out = new Quaternion(),
): Quaternion {
  const turn = stageYaw + dragYaw - yawOf(phoneQuaternion(startTilt));
  const spin = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn);
  return out.copy(spin).multiply(phoneQuaternion(tilt));
}

/** Everything that decides the view: the way to the stage, drags, and the phone if it reports. */
export interface GazeState {
  stageYaw: number;
  stagePitch: number;
  dragYaw: number;
  dragPitch: number;
  tilt: PhoneTilt | null;
  startTilt: PhoneTilt | null;
}

/** Where the head should face now: the phone's view when it reports, otherwise the drags. */
export function gazeTarget(gaze: GazeState, out = new Quaternion()): Quaternion {
  if (gaze.tilt && gaze.startTilt) {
    return phoneGaze(gaze.tilt, gaze.startTilt, gaze.stageYaw, gaze.dragYaw, out);
  }
  return headQuaternion(gaze.stageYaw + gaze.dragYaw, gaze.stagePitch + gaze.dragPitch, out);
}
