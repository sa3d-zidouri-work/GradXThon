// The face index of an event photo album: every face found in every photo, as a box and a
// face fingerprint. The organizer builds it once; the graduate's phone only reads it, so a
// search needs one selfie and no scan of the whole album. Feature: find all your photos.
// Owner: stream 11 (find my photos).
import { z } from "zod";

/** Where a face sits in its photo, as fractions of the photo's width and height (0 to 1). */
const faceBoxSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().positive().max(1),
  height: z.number().positive().max(1),
});

const indexedFaceSchema = z.object({
  box: faceBoxSchema,
  /** 128 numbers from the face model; fingerprints that lie close are the same person. */
  fingerprint: z.array(z.number()).length(128),
});

const indexedPhotoSchema = z.object({
  id: z.string().min(1),
  /** Where the photo is served, such as /photos/sample/gate-arrival.jpg. */
  src: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** A short Arabic line about the photo, such as "عند البوابة". */
  caption: z.string(),
  faces: z.array(indexedFaceSchema),
});

export const photoIndexSchema = z.object({
  /** The album's name as people see it. */
  title: z.string(),
  /** The face model that made the fingerprints; fingerprints of different models never mix. */
  model: z.string(),
  photos: z.array(indexedPhotoSchema),
});

export type FaceBox = z.infer<typeof faceBoxSchema>;
export type IndexedFace = z.infer<typeof indexedFaceSchema>;
export type IndexedPhoto = z.infer<typeof indexedPhotoSchema>;
export type PhotoIndex = z.infer<typeof photoIndexSchema>;

/** Checks an index read from a file and fails with a clear message when it is broken. */
export function readPhotoIndex(raw: unknown): PhotoIndex {
  return photoIndexSchema.parse(raw);
}

/** How many faces the album holds in all, for the organizer's summary. */
export function countFaces(index: PhotoIndex): number {
  return index.photos.reduce((total, photo) => total + photo.faces.length, 0);
}
