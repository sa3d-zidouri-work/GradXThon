// The small sounds and taps that make moving through the journey feel physical: a quick
// whoosh and a tick when the graduate runs to another station, and a stamp's thump when a
// finished station gets its stamp. Feature 35 (sound and haptics), for the swipe between
// stations (feature 5). Owner: stream 4 (moments, sharing and offline).
import { noise, readyAudio, tone } from "./celebration-sound";
import { isSoundOn } from "./sound-setting";
import { hasTouchedPage } from "./user-activation";

function buzz(milliseconds: number) {
  if (typeof navigator.vibrate === "function" && hasTouchedPage()) navigator.vibrate(milliseconds);
}

/** A whoosh that lasts as long as the run, then a tick as the runner reaches the station. */
export function playStride(seconds: number): void {
  if (!isSoundOn()) return;
  buzz(12);
  const context = readyAudio();
  if (!context) return;
  const start = context.currentTime + 0.02;
  noise(context, start, seconds, 0.1, 500, 2600);
  tone(context, 1567.98, start + seconds, 0.12, 0.05);
}

/** The thump of a rubber stamp. */
export function playStamp(): void {
  if (!isSoundOn()) return;
  buzz(35);
  const context = readyAudio();
  if (!context) return;
  const start = context.currentTime + 0.02;
  noise(context, start, 0.35, 0.5, 220, 70);
  noise(context, start, 0.06, 0.2, 2400, 1200);
}
