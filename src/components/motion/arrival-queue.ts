// Lines up the pieces that come into view at the same moment, so they arrive one after another
// like the lines of a presentation slide instead of all at once. A piece that scrolls in later,
// after the line has cleared, starts at once. The wait never grows past a ceiling, so a long
// card never holds its last part back.
// Features 4 and 7 (the card, its motion). Owner: motion thread.
import { arrivalStep } from "./motion-curves";

/** The longest any piece waits for the ones in front of it, in seconds. */
const longestWait = 0.6;

/** Returns a function that, given the time now in seconds, says how long the next piece waits. */
export function createArrivalQueue(step = arrivalStep, maxWait = longestWait) {
  let nextFreeAt = -Infinity;
  return function waitFor(now: number): number {
    const wait = Math.min(Math.max(0, nextFreeAt - now), maxWait);
    nextFreeAt = now + wait + step;
    return wait;
  };
}

/** The one queue the whole page shares. */
export const pageArrivals = createArrivalQueue();
