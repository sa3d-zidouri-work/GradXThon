// The face model in the browser: loads face-api and its three small models once, then turns a
// picture into its faces (box + fingerprint). Everything runs on the device; no picture or
// fingerprint is sent anywhere. Feature: find all your photos. Owner: stream 11 (find my photos).
import type { IndexedFace } from "@/photos/photo-index";

type FaceApi = typeof import("@vladmandic/face-api");
export type Picture = HTMLImageElement | HTMLCanvasElement;

/** Written into every index, so fingerprints from another model are never compared. */
export const FACE_MODEL_NAME = "face-api 1.7 tiny detector + 68 landmarks + recognition 128";

const MODEL_FOLDER = "/models/face-api";

/**
 * How finely the detector looks (multiples of 32), tried in order until one finds a face. A
 * selfie has one big face; an event photo has many small ones, so it gets a finer look first,
 * and a coarser one for a close-up whose big face the fine look misses.
 */
const DETECTOR_SIZES = { selfie: [416], event: [800, 416] } as const;
const MIN_FACE_SCORE = 0.45;

let loading: Promise<FaceApi> | null = null;

/** Loads the library and models the first time; later calls reuse them. */
export function loadFaceModel(): Promise<FaceApi> {
  loading ??= (async () => {
    const faceapi = await import("@vladmandic/face-api");
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_FOLDER),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_FOLDER),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_FOLDER),
    ]);
    return faceapi;
  })().catch((error: unknown) => {
    loading = null; // let the next attempt try again
    throw error;
  });
  return loading;
}

export async function findFaces(
  picture: Picture,
  kind: keyof typeof DETECTOR_SIZES,
): Promise<IndexedFace[]> {
  for (const inputSize of DETECTOR_SIZES[kind]) {
    const faces = await findFacesAtSize(picture, inputSize);
    if (faces.length > 0) return faces;
  }
  return [];
}

async function findFacesAtSize(picture: Picture, inputSize: number): Promise<IndexedFace[]> {
  const faceapi = await loadFaceModel();
  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize,
    scoreThreshold: MIN_FACE_SCORE,
  });
  const results = await faceapi
    .detectAllFaces(picture, options)
    .withFaceLandmarks()
    .withFaceDescriptors();
  const { width, height } = pictureSize(picture);
  return results.map(({ detection, descriptor }) => ({
    box: {
      x: clamp(detection.box.x / width),
      y: clamp(detection.box.y / height),
      width: clamp(detection.box.width / width),
      height: clamp(detection.box.height / height),
    },
    fingerprint: Array.from(descriptor, (value) => Math.round(value * 1e4) / 1e4),
  }));
}

export function pictureSize(picture: Picture): { width: number; height: number } {
  return picture instanceof HTMLImageElement
    ? { width: picture.naturalWidth, height: picture.naturalHeight }
    : { width: picture.width, height: picture.height };
}

function clamp(fraction: number): number {
  return Math.min(1, Math.max(0, fraction));
}
