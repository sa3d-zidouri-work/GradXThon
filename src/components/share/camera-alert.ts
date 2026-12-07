// The "get the camera ready" alert: a chime and a long buzz, strong enough to notice in a
// loud stadium. Respects the sound setting, and stays silent until the page has been
// touched (browsers block sound and vibration before that).
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
import { playCelebrationSound } from "@/components/moments/celebration-sound";
import { isSoundOn } from "@/components/moments/sound-setting";
import { hasTouchedPage } from "@/components/moments/user-activation";

/** Buzz and pause lengths in milliseconds: three rising buzzes. */
const ALERT_VIBRATION = [200, 120, 200, 120, 500];

export function soundCameraAlert(): void {
  if (!isSoundOn()) return;
  playCelebrationSound("big", []);
  if (typeof navigator.vibrate === "function" && hasTouchedPage()) {
    navigator.vibrate(ALERT_VIBRATION);
  }
}
