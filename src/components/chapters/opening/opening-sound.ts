// The opening's sound, made live with the Web Audio API (no audio files): a low crowd murmur
// in the dark, a deep thud as each floodlight switches on, a warm swell when the show starts,
// a rising shimmer while the spot searches, then a hit, a bright chord, a cheer and applause
// when it finds the graduate. Every sound sits on the same cues as the picture.
// Feature 34. Owner: stream 8 (chapters and card objects).
import { openingCues } from "./opening-script";

type Envelope = [seconds: number, level: number][];

/** Moves an audio value through levels at given times (linear ramps between them). */
function shape(param: AudioParam, points: Envelope) {
  const [[firstTime, firstLevel], ...rest] = points;
  param.setValueAtTime(firstLevel, firstTime);
  for (const [time, level] of rest) param.linearRampToValueAtTime(level, time);
}

function whiteNoise(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < channel.length; index++) channel[index] = Math.random() * 2 - 1;
  return buffer;
}

interface Voice {
  context: AudioContext;
  out: AudioNode;
  noise: AudioBuffer;
}

/** Filtered noise from `start` to `stop`, with its own loudness and filter movement. */
function noiseLayer(
  { context, out, noise }: Voice,
  filterType: BiquadFilterType,
  frequency: Envelope,
  loudness: Envelope,
  q = 0.8,
) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noise;
  source.loop = true;
  filter.type = filterType;
  filter.Q.value = q;
  shape(filter.frequency, frequency);
  shape(gain.gain, loudness);
  source.connect(filter).connect(gain).connect(out);
  source.start(loudness[0][0], Math.random() * 1.5);
  source.stop(loudness[loudness.length - 1][0] + 0.05);
}

function toneLayer(
  { context, out }: Voice,
  type: OscillatorType,
  frequency: Envelope,
  loudness: Envelope,
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  shape(oscillator.frequency, frequency);
  shape(gain.gain, loudness);
  oscillator.connect(gain).connect(out);
  oscillator.start(loudness[0][0]);
  oscillator.stop(loudness[loudness.length - 1][0] + 0.05);
}

/** A floodlight bank switching on: a deep thud, a relay click and a short electric hum. */
function floodlightThud(voice: Voice, at: number) {
  toneLayer(
    voice,
    "sine",
    [
      [at, 120],
      [at + 0.4, 38],
    ],
    [
      [at, 0],
      [at + 0.01, 0.7],
      [at + 0.6, 0],
    ],
  );
  noiseLayer(
    voice,
    "bandpass",
    [[at, 2600]],
    [
      [at, 0],
      [at + 0.005, 0.35],
      [at + 0.05, 0],
    ],
    2,
  );
  toneLayer(
    voice,
    "sawtooth",
    [[at, 50]],
    [
      [at, 0],
      [at + 0.05, 0.03],
      [at + 1.4, 0],
    ],
  );
}

/** Hundreds of short claps, thick at first and thinning out. */
function applause(voice: Voice, at: number, seconds: number) {
  for (let clap = 0; clap < 320; clap++) {
    const when = at + seconds * Math.random() ** 1.7;
    const fade = 1 - (when - at) / seconds;
    const size = (0.04 + Math.random() * 0.12) * fade;
    const frequency = 900 + Math.random() * 1800;
    noiseLayer(
      voice,
      "bandpass",
      [[when, frequency]],
      [
        [when, size],
        [when + 0.014, 0],
      ],
      1.4,
    );
  }
}

/** Schedules the whole show. `zero` is the audio time of show second 0. */
function scheduleShow(voice: Voice, zero: number, from: number) {
  const { mastsOn, showOn, sweepStart, seatFound, end } = openingCues;
  const at = (cue: number) => zero + cue;
  const start = at(from) + 0.02;
  const fadeOut = at(end + 3);

  // The crowd: a murmur in the dark that opens up with the show and roars at the find.
  noiseLayer(
    voice,
    "lowpass",
    [
      [start, 380],
      [at(showOn), 520],
      [at(seatFound), 1300],
      [fadeOut, 700],
    ],
    [
      [start, 0.0],
      [start + 0.8, 0.05],
      [at(showOn) + 1, 0.09],
      [at(seatFound), 0.12],
      [fadeOut, 0],
    ],
  );
  mastsOn.filter((cue) => cue >= from).forEach((cue) => floodlightThud(voice, at(cue)));

  // The show starts: a low whoom and a soft chord that holds until the find.
  const swell = Math.max(at(showOn), start);
  noiseLayer(
    voice,
    "lowpass",
    [[swell, 160]],
    [
      [swell, 0],
      [swell + 0.5, 0.5],
      [swell + 2.4, 0],
    ],
  );
  [130.81, 196, 261.63, 329.63].forEach((note) =>
    toneLayer(
      voice,
      "sine",
      [[swell, note]],
      [
        [swell, 0],
        [swell + 1.6, 0.035],
        [at(seatFound) + 2, 0],
      ],
    ),
  );

  // The spot searches: a shimmer that rises and stops dead when it lands.
  noiseLayer(
    voice,
    "bandpass",
    [
      [at(sweepStart), 450],
      [at(seatFound), 4200],
    ],
    [
      [at(sweepStart), 0],
      [at(seatFound) - 0.05, 0.14],
      [at(seatFound), 0],
    ],
    3,
  );

  // Found: a deep hit, a bright chord, the cheer and applause.
  const found = at(seatFound);
  toneLayer(
    voice,
    "sine",
    [
      [found, 70],
      [found + 0.6, 45],
    ],
    [
      [found, 0],
      [found + 0.01, 0.7],
      [found + 1.2, 0],
    ],
  );
  [523.25, 659.25, 783.99, 1046.5].forEach((note) =>
    toneLayer(
      voice,
      "triangle",
      [[found, note]],
      [
        [found, 0],
        [found + 0.02, 0.07],
        [found + 3.5, 0],
      ],
    ),
  );
  noiseLayer(
    voice,
    "bandpass",
    [[found, 900]],
    [
      [found, 0],
      [found + 0.3, 0.32],
      [found + 4.5, 0],
    ],
    0.5,
  );
  noiseLayer(
    voice,
    "bandpass",
    [[found, 2600]],
    [
      [found, 0],
      [found + 0.4, 0.12],
      [found + 3.5, 0],
    ],
    0.9,
  );
  applause(voice, found + 0.2, 4);
}

export interface OpeningSound {
  /** Plays the show from a show second (0, or later after a film). */
  play(fromSecond: number): void;
  stop(): void;
}

/**
 * Made while the tap that opened the journey is still fresh, since phones only allow sound
 * after a tap; the show itself starts later, once the stadium has drawn its first frame.
 */
export function prepareOpeningSound(): OpeningSound | null {
  if (typeof AudioContext === "undefined") return null;
  const context = new AudioContext();
  // Without a fresh tap (a journey opened from a link) the resume waits, and closing the
  // opening first rejects it; the show then simply stays silent.
  context.resume().catch(() => undefined);
  const out = context.createGain();
  out.gain.value = 0.9;
  out.connect(context.createDynamicsCompressor()).connect(context.destination);
  const voice = { context, out, noise: whiteNoise(context) };
  return {
    play: (fromSecond) => scheduleShow(voice, context.currentTime + 0.05 - fromSecond, fromSecond),
    stop: () => {
      out.gain.setTargetAtTime(0, context.currentTime, 0.12);
      setTimeout(() => void context.close(), 700);
    },
  };
}
