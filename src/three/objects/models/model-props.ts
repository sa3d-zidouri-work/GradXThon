// What every miniature receives: the graduate's college color, for the part that is "theirs".
// Feature 40. Owner: stream 8 (chapters and card objects).

export interface ModelProps {
  accent: string;
}

/** A loop's progress from 0 to 1, repeating every `seconds`, shifted by `offset` seconds. */
export function loopProgress(time: number, seconds: number, offset = 0): number {
  return ((((time + offset) % seconds) + seconds) % seconds) / seconds;
}
