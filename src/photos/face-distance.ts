// How alike two faces are: the distance between their fingerprints, the line that separates
// "same person" from "someone else", and how sure a match is. Feature: find all your photos.
// Owner: stream 11 (find my photos).

/**
 * Two fingerprints closer than this belong to the same person. The face model's authors
 * advise 0.6, but on the sample album two photos of one person came out 0.29 to 0.41 apart
 * while look-alike strangers (same age, same ghutra or hijab) came out at 0.47 and more. A
 * missed photo costs less than someone else's photo in your album, so the line is strict.
 */
export const SAME_PERSON_DISTANCE = 0.45;

/** Below this distance a match is "sure"; between it and the same-person line, "likely". */
export const SURE_DISTANCE = 0.4;

export type MatchStrength = "sure" | "likely";

/** The straight-line (Euclidean) distance between two fingerprints of the same length. */
export function fingerprintDistance(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Fingerprints differ in length: ${a.length} and ${b.length}`);
  }
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const difference = a[i] - b[i];
    sum += difference * difference;
  }
  return Math.sqrt(sum);
}

/** The smallest distance from a fingerprint to any of the references. */
export function closestDistance(
  fingerprint: readonly number[],
  references: readonly (readonly number[])[],
): number {
  return Math.min(...references.map((reference) => fingerprintDistance(fingerprint, reference)));
}

export function isSamePerson(distance: number): boolean {
  return distance < SAME_PERSON_DISTANCE;
}

export function matchStrength(distance: number): MatchStrength {
  return distance < SURE_DISTANCE ? "sure" : "likely";
}
