// Celebration sounds made live with the Web Audio API, so there are no audio files to load:
// a short chime, a rising arpeggio, and for the finale a whoosh of caps and firework booms
// on the same beats as the visuals. Feature 35 (sound and haptics).
// Owner: stream 4 (moments, sharing and offline).
import type { CelebrationSize } from "./celebration-plan";
import { hasTouchedPage } from "./user-activation";

let audio: AudioContext | null = null;

/** Sound only plays after the person has touched the page (browsers block it otherwise). */
export function readyAudio(): AudioContext | null {
  if (typeof AudioContext === "undefined" || !hasTouchedPage()) return null;
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

export function tone(
  context: AudioContext,
  frequency: number,
  at: number,
  length: number,
  volume: number,
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(at);
  oscillator.stop(at + length + 0.05);
}

/** Filtered noise: a low boom, a high crackle or a rising whoosh. */
export function noise(
  context: AudioContext,
  at: number,
  length: number,
  volume: number,
  from: number,
  to: number,
) {
  const samples = Math.floor(context.sampleRate * length);
  const buffer = context.createBuffer(1, samples, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < samples; index++) channel[index] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(at);
}

/** C major, from C5 up: the notes of every chime. */
const NOTES = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093];

export function playCelebrationSound(size: CelebrationSize, burstTimes: number[]): void {
  const context = readyAudio();
  if (!context) return;
  const start = context.currentTime + 0.05;
  const notes = size === "small" ? NOTES.slice(2, 5) : NOTES;
  notes.forEach((frequency, index) => tone(context, frequency, start + index * 0.07, 0.6, 0.12));
  if (size !== "finale") return;
  noise(context, start, 0.9, 0.35, 300, 2600); // the caps fly up
  burstTimes.forEach((burst) => {
    noise(context, start + burst, 0.9, 0.6, 140, 60); // boom
    noise(context, start + burst + 0.12, 0.5, 0.18, 5000, 2500); // crackle
  });
}
