// Takes the still from the live camera: the whole picture the camera sees, made phone-sized,
// and turned the same way as the preview (a selfie stays mirrored, as the graduate saw it).
// Station snapshots feature (in-app camera). Owner: stream 4 (moments, sharing and offline).
import { shrinkScale } from "@/station-photos/shrink-photo";
import { releaseCanvas } from "../frame/canvas-to-file";

const quality = 0.86;

export function takePicture(video: HTMLVideoElement, isMirrored: boolean): Promise<Blob | null> {
  const { videoWidth, videoHeight } = video;
  if (videoWidth === 0 || videoHeight === 0) return Promise.resolve(null);
  const scale = shrinkScale(videoWidth, videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(videoWidth * scale);
  canvas.height = Math.round(videoHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(null);
  if (isMirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) =>
    canvas.toBlob(
      (blob) => {
        releaseCanvas(canvas);
        resolve(blob);
      },
      "image/jpeg",
      quality,
    ),
  );
}
