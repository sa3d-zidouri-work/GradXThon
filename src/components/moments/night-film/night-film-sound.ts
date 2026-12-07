// The night film's sound, made live with the Web Audio API: a soft whoosh while the camera
// flies, a note that climbs with each shot as the graduate arrives, applause and a chord when
// their name is called on the stage, and a rising arpeggio over the whole route at the end.
// Part of "your night in a minute"; feature 35 (sound). Owner: stream 4 (moments).
import { noise, readyAudio, tone } from "../celebration-sound";
import { isSoundOn } from "../sound-setting";

/** G major pentatonic climbing, one note per shot. */
const shotNotes = [392, 440, 493.88, 587.33, 659.25, 783.99, 880];
const finaleNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51];

function audioIfOn(): AudioContext | null {
  return isSoundOn() ? readyAudio() : null;
}

/** A whoosh for the flight, then the shot's note as the camera lands. */
export function playShotCue(shotIndex: number, flightSeconds: number, isStage: boolean) {
  const context = audioIfOn();
  if (!context) return;
  const start = context.currentTime + 0.02;
  if (flightSeconds > 0) noise(context, start, flightSeconds, 0.05, 260, 1600);
  const lands = start + flightSeconds;
  const note = shotNotes[Math.min(shotIndex, shotNotes.length - 1)];
  tone(context, note, lands, 1.6, 0.06);
  tone(context, note * 1.5, lands + 0.09, 1.3, 0.035);
  if (!isStage) return;
  [1, 1.26, 1.5, 2].forEach((ratio, index) =>
    tone(context, 523.25 * ratio, lands + 1.6 + index * 0.05, 2.4, 0.05),
  );
  noise(context, lands + 1.5, 2.8, 0.09, 1800, 900);
}

export function playFinale(flightSeconds: number) {
  const context = audioIfOn();
  if (!context) return;
  const lands = context.currentTime + 0.02 + flightSeconds;
  finaleNotes.forEach((note, index) => tone(context, note, lands + index * 0.12, 2, 0.05));
}
