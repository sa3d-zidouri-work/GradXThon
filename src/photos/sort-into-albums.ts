// The organizer's sort: with one reference photo per graduate (one shot), every face in the
// event album goes to the graduate it belongs to, and each graduate gets an album. A face is
// named only when it is inside the same-person line and clearly nearer one graduate than any
// other; guests, families and unsure faces stay unnamed. Feature: find all your photos.
// Owner: stream 11 (find my photos).
import { fingerprintDistance, isSamePerson, matchStrength } from "./face-distance";
import type { PhotoMatch } from "./find-my-photos";
import type { IndexedFace, IndexedPhoto, PhotoIndex } from "./photo-index";

/**
 * When the two nearest graduates are closer together than this, the face is too unsure to
 * name (look-alike siblings, a blurred face) and stays unnamed.
 */
export const AMBIGUITY_MARGIN = 0.06;

export interface GraduateReference {
  graduateId: string;
  fingerprint: number[];
}

export interface GraduateAlbum {
  graduateId: string;
  matches: PhotoMatch[];
}

export interface SortedAlbums {
  /** One album per reference, in the order the references came, even when empty. */
  albums: GraduateAlbum[];
  /** Faces that match nobody: guests, families, other graduates. */
  unknownFaces: number;
  /** Faces near two graduates at once, left unnamed on purpose. */
  unsureFaces: number;
}

type FaceVerdict =
  | { kind: "named"; graduateId: string; distance: number }
  | { kind: "unknown" }
  | { kind: "unsure" };

/** Decides who one face is, if anyone. */
export function nameFace(face: IndexedFace, references: readonly GraduateReference[]): FaceVerdict {
  const ranked = references
    .map((reference) => ({
      graduateId: reference.graduateId,
      distance: fingerprintDistance(face.fingerprint, reference.fingerprint),
    }))
    .sort((a, b) => a.distance - b.distance);
  const [nearest, runnerUp] = ranked;
  if (!nearest || !isSamePerson(nearest.distance)) return { kind: "unknown" };
  if (runnerUp && runnerUp.distance - nearest.distance < AMBIGUITY_MARGIN)
    return { kind: "unsure" };
  return { kind: "named", ...nearest };
}

export function sortIntoAlbums(
  references: readonly GraduateReference[],
  index: PhotoIndex,
): SortedAlbums {
  const albums = new Map(references.map((reference) => [reference.graduateId, [] as PhotoMatch[]]));
  let unknownFaces = 0;
  let unsureFaces = 0;
  for (const photo of index.photos) {
    for (const face of photo.faces) {
      const verdict = nameFace(face, references);
      if (verdict.kind === "unknown") unknownFaces += 1;
      if (verdict.kind === "unsure") unsureFaces += 1;
      if (verdict.kind === "named") {
        addToAlbum(albums.get(verdict.graduateId)!, photo, face, verdict.distance);
      }
    }
  }
  return {
    albums: [...albums].map(([graduateId, matches]) => ({
      graduateId,
      matches: matches.sort((a, b) => a.distance - b.distance),
    })),
    unknownFaces,
    unsureFaces,
  };
}

/** A graduate appears once per photo: when two faces both look like them, keep the closer. */
function addToAlbum(album: PhotoMatch[], photo: IndexedPhoto, face: IndexedFace, distance: number) {
  const match: PhotoMatch = { photo, face, distance, strength: matchStrength(distance) };
  const existing = album.findIndex((entry) => entry.photo.id === photo.id);
  if (existing === -1) album.push(match);
  else if (distance < album[existing].distance) album[existing] = match;
}
