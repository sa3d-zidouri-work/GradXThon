// The procession's own clock: the simulated moment on ceremony night, play and pause, the
// playback speed, whether the camera rides along and from where (ride-views.ts), and how far
// into your walk in the ride is (while you walk in, the night's moment waits). Shared by
// the 3D scene, the 2D map and the controls. Features 10 and 15. Owner: stream 6 (procession and figures).
import { create } from "zustand";
import type { RideView } from "./ride-views";

interface ProcessionClockState {
  /** The simulated moment, epoch ms. */
  time: number;
  /** The procession's time window; the clock stays inside it. */
  from: number;
  to: number;
  playing: boolean;
  /** Simulated seconds per real second. */
  speed: number;
  /** The walk-with-me ride is on. */
  riding: boolean;
  /** Where the ride watches from; "auto" cuts between the views. */
  rideView: RideView;
  /** Simulated seconds since the ride's walk in began; null when not walking in. */
  walkInSeconds: number | null;
  /** Which plan the clock was set up for, so a re-render does not restart it. */
  setUpFor: object | null;
  setUp(plan: object, window: { from: number; to: number }, start: StartState): void;
  advance(realSeconds: number): void;
  seek(time: number): void;
  setPlaying(playing: boolean): void;
  setSpeed(speed: number): void;
  setRiding(riding: boolean): void;
  setRideView(view: RideView): void;
  setWalkInSeconds(seconds: number | null): void;
}

interface StartState {
  time: number;
  speed: number;
  playing: boolean;
}

export const useProcessionClock = create<ProcessionClockState>()((set, get) => {
  const clamp = (time: number) => Math.min(get().to, Math.max(get().from, time));
  return {
    time: 0,
    from: 0,
    to: 0,
    playing: false,
    speed: 1,
    riding: false,
    rideView: "auto",
    walkInSeconds: null,
    setUpFor: null,
    setUp: (plan, window, start) =>
      set({ ...window, ...start, setUpFor: plan, riding: false, walkInSeconds: null }),
    advance: (realSeconds) => {
      const { playing, time, speed, to, walkInSeconds } = get();
      if (!playing) return;
      if (walkInSeconds !== null) return set({ walkInSeconds: walkInSeconds + realSeconds * speed });
      const next = clamp(time + realSeconds * speed * 1000);
      set({ time: next, playing: next < to });
    },
    // Moving through the night ends a walk in.
    seek: (time) => set({ time: clamp(time), walkInSeconds: null }),
    setPlaying: (playing) => set({ playing }),
    setSpeed: (speed) => set({ speed }),
    setRiding: (riding) => set({ riding }),
    setRideView: (rideView) => set({ rideView }),
    setWalkInSeconds: (walkInSeconds) => set({ walkInSeconds }),
  };
});
