// The graduate's search: given one selfie's fingerprint (one shot), list every photo in the
// album that has a face close enough to it, surest first. Photos the graduate marked "ليست
// أنا" stay out. Faces the graduate confirms can join the references, so each confirmation
// sharpens the next search. Feature: find all your photos. Owner: stream 11 (find my photos).
import { closestDistance, isSamePerson, matchStrength, type MatchStrength } from "./face-distance";
import type { IndexedFace, IndexedPhoto, PhotoIndex } from "./photo-index";

export interface PhotoMatch {
  photo: IndexedPhoto;
  /** The face in the photo that is you. */
  face: IndexedFace;
  distance: number;
  strength: MatchStrength;
}

export interface FindOptions {
  /** Photos the graduate marked "ليست أنا". */
  hiddenPhotoIds?: ReadonlySet<string>;
}

/** The face in a photo closest to the references, with its distance, or null if none. */
export function closestFace(
  faces: readonly IndexedFace[],
  references: readonly (readonly number[])[],
): { face: IndexedFace; distance: number } | null {
  let best: { face: IndexedFace; distance: number } | null = null;
  for (const face of faces) {
    const distance = closestDistance(face.fingerprint, references);
    if (!best || distance < best.distance) best = { face, distance };
  }
  return best;
}

export function findMyPhotos(
  references: readonly (readonly number[])[],
  index: PhotoIndex,
  { hiddenPhotoIds = new Set() }: FindOptions = {},
): PhotoMatch[] {
  if (references.length === 0) return [];
  const matches: PhotoMatch[] = [];
  for (const photo of index.photos) {
    if (hiddenPhotoIds.has(photo.id)) continue;
    const closest = closestFace(photo.faces, references);
    if (!closest || !isSamePerson(closest.distance)) continue;
    matches.push({ photo, ...closest, strength: matchStrength(closest.distance) });
  }
  return matches.sort((a, b) => a.distance - b.distance);
}
