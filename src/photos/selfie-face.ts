// Picks the face to search with from a selfie: the biggest face in the picture, since the
// person holding the phone is the closest one. Says why when the selfie cannot be used.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import type { IndexedFace } from "./photo-index";

/** A face smaller than this share of the picture's width is too far away to trust. */
export const SMALLEST_SELFIE_FACE = 0.12;

export type SelfieCheck =
  { ok: true; face: IndexedFace } | { ok: false; reason: "no-face" | "face-too-small" };

export function pickSelfieFace(faces: readonly IndexedFace[]): SelfieCheck {
  if (faces.length === 0) return { ok: false, reason: "no-face" };
  const biggest = faces.reduce((best, face) =>
    face.box.width * face.box.height > best.box.width * best.box.height ? face : best,
  );
  if (biggest.box.width < SMALLEST_SELFIE_FACE) return { ok: false, reason: "face-too-small" };
  return { ok: true, face: biggest };
}
