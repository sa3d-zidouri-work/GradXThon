// What the in-app camera asks the browser for, whether this browser can open it at all, and
// what went wrong when it can't start, sorted into the three cases the screen explains. No
// browser calls happen here, so it can be tested. Station snapshots feature (in-app camera).
// Owner: stream 4 (moments, sharing and offline).

export type CameraFacing = "user" | "environment";
export type CameraProblem = "denied" | "unavailable" | "failed";

/** The front camera for a selfie, or the back one, at phone photo size and with no sound. */
export function cameraRequest(facing: CameraFacing): MediaStreamConstraints {
  return {
    audio: false,
    video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  };
}

export function otherFacing(facing: CameraFacing): CameraFacing {
  return facing === "user" ? "environment" : "user";
}

interface CameraPlace {
  isSecureContext?: boolean;
  navigator?: { mediaDevices?: { getUserMedia?: unknown } };
}

/**
 * Browsers open the camera only on a secure (https) page that offers getUserMedia; anywhere
 * else the snapshot falls back to the phone's own camera app.
 */
export function canUseCamera(place: CameraPlace = globalThis): boolean {
  return (
    place.isSecureContext === true &&
    typeof place.navigator?.mediaDevices?.getUserMedia === "function"
  );
}

/** The graduate said no, or the browser's settings block the camera for this site. */
const deniedNames = new Set(["NotAllowedError", "SecurityError", "PermissionDeniedError"]);
/** The device has no camera that fits. */
const missingNames = new Set(["NotFoundError", "OverconstrainedError", "DevicesNotFoundError"]);

/** Sorts a failed camera start into what the screen can explain and offer. */
export function cameraProblem(error: unknown): CameraProblem {
  const name =
    typeof error === "object" && error !== null && "name" in error ? String(error.name) : "";
  if (deniedNames.has(name)) return "denied";
  if (missingNames.has(name)) return "unavailable";
  return "failed";
}

/** How many cameras the device has; the switch button shows only for two or more. */
export function countCameras(devices: readonly Pick<MediaDeviceInfo, "kind">[]): number {
  return devices.filter((device) => device.kind === "videoinput").length;
}
