// The face model in the browser: loads face-api and its three small models once (with a byte
// count for the progress bar), warms it up early so the first real search is quick, then turns
// a picture into its faces (box + fingerprint). Everything runs on the device; no picture or
// fingerprint is sent anywhere. Feature: find all your photos. Owner: stream 11 (find my photos).
import type { IndexedFace } from "@/photos/photo-index";
import { downloadWeights, readManifests } from "./face-weights";
import { loadPicture } from "./load-picture";
import { setModelProgress } from "./model-progress";

type FaceApi = typeof import("@vladmandic/face-api");
export type Picture = HTMLImageElement | HTMLCanvasElement;

/** Written into every index, so fingerprints from another model are never compared. */
export const FACE_MODEL_NAME = "face-api 1.7 tiny detector + 68 landmarks + recognition 128";

const MODEL_FOLDER = "/models/face-api";
const MODEL_FILES = [
  "tiny_face_detector_model",
  "face_landmark_68_model",
  "face_recognition_model",
];

/**
 * How finely the detector looks (multiples of 32), tried in order until one finds a face. A
 * selfie has one big face; an event photo has many small ones, so it gets a finer look first,
 * and a coarser one for a close-up whose big face the fine look misses.
 */
const DETECTOR_SIZES = { selfie: [416], event: [800, 416] } as const;
const MIN_FACE_SCORE = 0.45;

let loading: Promise<FaceApi> | null = null;
let warming: Promise<void> | null = null;

/** Loads the library and models the first time; later calls reuse them. */
export function loadFaceModel(): Promise<FaceApi> {
  loading ??= (async () => {
    setModelProgress({ status: "downloading", fraction: 0 });
    const [faceapi, download] = await Promise.all([
      import("@vladmandic/face-api"),
      readManifests(MODEL_FOLDER, MODEL_FILES),
    ]);
    let received = 0;
    const countBytes = (bytes: number) => {
      received += bytes;
      setModelProgress({
        status: "downloading",
        fraction: Math.min(1, received / download.totalBytes),
      });
    };
    const [detector, landmarks, recognition] = await Promise.all(
      download.manifests.map((groups) =>
        downloadWeights(faceapi, MODEL_FOLDER, groups, countBytes),
      ),
    );
    faceapi.nets.tinyFaceDetector.loadFromWeightMap(detector);
    faceapi.nets.faceLandmark68Net.loadFromWeightMap(landmarks);
    faceapi.nets.faceRecognitionNet.loadFromWeightMap(recognition);
    setModelProgress({ status: "ready", fraction: 1 });
    return faceapi;
  })().catch((error: unknown) => {
    loading = null; // let the next attempt try again
    setModelProgress({ status: "failed", fraction: 0 });
    throw error;
  });
  return loading;
}

/**
 * Starts the download as soon as the page is open, then runs the model once on a sample face
 * so the graphics card has its programs ready: the graduate's own search is then quick.
 */
export function prepareFaceModel(warmUpSrc: string | null): Promise<void> {
  warming ??= (async () => {
    await loadFaceModel();
    if (warmUpSrc) await findFaces(await loadPicture(warmUpSrc), "selfie");
  })().catch(() => {
    warming = null;
  });
  return warming;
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
