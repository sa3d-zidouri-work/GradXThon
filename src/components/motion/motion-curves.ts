// The motion language of the team's CoreSched presentation, shared by every screen: one gliding
// curve for things that arrive, a sharper one for titles rising out of a mask, an in-and-out
// curve for camera flights, and the step between pieces that arrive one after another.
// The same curves live in CSS as --ease-glide and --ease-mask (src/app/globals.css).
// Features 4, 5 and 7 (cards and their motion), 11 and 12 (camera flights).
// Owner: motion thread (presentation-style motion across the site).

type Bezier = [number, number, number, number];

/** Things that arrive: a quick start that settles slowly, with no bounce. */
export const glide: Bezier = [0.2, 0.7, 0.1, 1];

/** Titles that rise out of a mask: a little firmer than the glide. */
export const maskRise: Bezier = [0.2, 0.8, 0.1, 1];

/** The time between two pieces that arrive in turn, in seconds. */
export const arrivalStep = 0.12;

/** Camera flights speed up, cruise and slow down evenly (cubic ease in and out). */
export function flightEase(progress: number): number {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

/** Light sweeps fast and fades as it slows (cubic ease out). */
export function sweepEase(progress: number): number {
  return 1 - (1 - progress) ** 3;
}
