// The organizer's indexing step, run in the browser: opens each event photo, finds every face
// in it and writes the album's face index, reporting progress after each photo. The same step
// indexes photos a visitor picks on the device. Feature: find all your photos.
// Owner: stream 11 (find my photos).
import type { IndexedPhoto, PhotoIndex } from "@/photos/photo-index";
import { FACE_MODEL_NAME, findFaces, pictureSize, type Picture } from "./face-model";

export interface PhotoToIndex {
  id: string;
  caption: string;
  /** Where the photo is shown from: a served address or a preview made on the device. */
  src: string;
  open: () => Promise<Picture>;
}

export type IndexProgress = (done: number, total: number, facesSoFar: number) => void;

export async function buildPhotoIndex(
  title: string,
  photos: readonly PhotoToIndex[],
  onProgress: IndexProgress = () => {},
): Promise<PhotoIndex> {
  const indexed: IndexedPhoto[] = [];
  let facesSoFar = 0;
  for (const photo of photos) {
    const picture = await photo.open();
    const faces = await findFaces(picture, "event");
    const { width, height } = pictureSize(picture);
    indexed.push({ id: photo.id, src: photo.src, caption: photo.caption, width, height, faces });
    facesSoFar += faces.length;
    onProgress(indexed.length, photos.length, facesSoFar);
  }
  return { title, model: FACE_MODEL_NAME, photos: indexed };
}
