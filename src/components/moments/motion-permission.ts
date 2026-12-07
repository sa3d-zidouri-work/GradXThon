// iPhones only share the phone's movement with a page after the person allows it, asked from
// a tap. Android and computers need no asking. Feature 35 (shake to toss the cap).
// Owner: stream 4 (moments, sharing and offline).

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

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
  const request = (DeviceMotionEvent as MotionEventWithPermission).requestPermission;
  if (request) await request().catch(() => "denied");
}
