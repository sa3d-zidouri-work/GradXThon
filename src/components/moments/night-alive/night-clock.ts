// The living night's playback clock: a moment on ceremony night that moves on with real
// time, fast enough to play the whole night in about a minute and a half, slowing down
// around the graduate's own moment on stage so they can watch themselves cross it. The
// scrubber sets it; the 3D world and the clock face read it every frame.
// Plain TypeScript, no React and no 3D code. Part of "the whole night, alive".
// Owner: stream 4 (moments, sharing and offline).
import type { NightWindow } from "./night-window";

/** Real seconds the whole night takes at full speed. */
const nightSeconds = 95;
/** Around your moment the night slows to this many seconds per real second... */
const yourMomentSpeed = 6;
/** ...for this long either side of it (simulated), easing back over the ramp. */
const holdMs = 40_000;
const rampMs = 12 * 60_000;

export class NightClock {
  moment: number;
  isPlaying = true;
  private readonly fullSpeed: number;

  constructor(
    private readonly window: NightWindow,
    private readonly yourMomentAt: number | null,
    startAt = window.from,
  ) {
    this.moment = startAt;
    this.fullSpeed = (window.to - window.from) / (nightSeconds * 1000);
  }

  /** Simulated milliseconds per real millisecond at a moment. */
  speedAt(moment: number): number {
    if (this.yourMomentAt === null) return this.fullSpeed;
    const away = Math.max(Math.abs(moment - this.yourMomentAt) - holdMs, 0);
    const ease = Math.min(away / rampMs, 1);
    const smooth = ease * ease * (3 - 2 * ease);
    return yourMomentSpeed + (this.fullSpeed - yourMomentSpeed) * smooth;
  }

  /** Moves on by a frame's worth of real time; stops at the end of the night. */
  advance(realMs: number) {
    if (!this.isPlaying) return;
    this.moment = Math.min(this.moment + realMs * this.speedAt(this.moment), this.window.to);
    if (this.moment >= this.window.to) this.isPlaying = false;
  }

  seek(moment: number) {
    this.moment = Math.min(Math.max(moment, this.window.from), this.window.to);
  }

  /** Plays from the start again when the night has ended. */
  play() {
    if (this.moment >= this.window.to) this.moment = this.window.from;
    this.isPlaying = true;
  }

  pause() {
    this.isPlaying = false;
  }
}
