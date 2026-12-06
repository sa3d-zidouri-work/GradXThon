// A short vibration with each celebration; the finale pulses with every firework burst.
// Android only: iPhones do not let web pages vibrate. Feature 35 (sound and haptics).
// Owner: stream 4 (moments, sharing and offline).
import type { CelebrationSize } from "./celebration-plan";
import { hasTouchedPage } from "./user-activation";

/** Alternating vibrate and pause lengths in milliseconds, as navigator.vibrate takes them. */
export function vibrationPattern(size: CelebrationSize, burstTimes: number[]): number[] {
  if (size === "small") return [30];
  if (size === "big") return [40, 70, 40];
  const pattern = [90];
  let at = 90;
  for (const burst of burstTimes) {
    const burstAt = Math.round(burst * 1000);
    pattern.push(Math.max(0, burstAt - at), 60);
    at = burstAt + 60;
  }
  return pattern;
}

/** Phones only vibrate after the person has touched the page. */
export function vibrateFor(size: CelebrationSize, burstTimes: number[]): void {
  if (typeof navigator.vibrate !== "function" || !hasTouchedPage()) return;
  navigator.vibrate(vibrationPattern(size, burstTimes));
}
