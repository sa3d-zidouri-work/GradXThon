// iPhones only share the phone's movement and tilt with a page after the person allows it,
// asked from a tap. Android and computers need no asking. Features 35 (shake to toss the cap)
// and 26 (the graduation pass that leans with the phone).
// Owner: stream 4 (moments, sharing and offline).

interface AsksPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

/** True on a phone or tablet that reports its movement. */
export function canSenseShake(): boolean {
  return (
    typeof window !== "undefined" &&
    "DeviceMotionEvent" in window &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

/** Call from a tap. Resolves quietly whatever the answer. */
export async function askToSenseShake(): Promise<void> {
  if (!canSenseShake()) return;
  const request = (DeviceMotionEvent as AsksPermission).requestPermission;
  if (request) await request().catch(() => "denied");
}

/** Call from a tap. Resolves quietly whatever the answer. */
export async function askToSenseTilt(): Promise<void> {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
  const request = (DeviceOrientationEvent as AsksPermission).requestPermission;
  if (request) await request().catch(() => "denied");
}
