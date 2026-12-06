// The exit simulation's own clock: a simulated moment on ceremony night that the 3D crowd
// moves forward every frame and the controls read and pause. Feature 23.
// Owner: stream 7 (campus, buses and exit).

/** The whole exit plays in this many seconds, then starts again. */
const playSeconds = 24;

export class SimulationClock {
  moment = 0;
  isPlaying = true;

  /** Moves the clock on by a frame's worth of real seconds, looping over the exit. */
  advance(realSeconds: number, startsAt: number, endsAt: number) {
    if (this.moment < startsAt || this.moment > endsAt) this.moment = startsAt;
    if (this.isPlaying) this.moment += (realSeconds * (endsAt - startsAt)) / playSeconds;
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
  }
}
