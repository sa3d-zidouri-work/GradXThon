// The live camera behind the station frame: asks the browser for the front camera (which shows
// the permission prompt the first time), plays it in the video element, switches to the back
// camera and back, starts again after a problem, and stops the camera whenever the screen
// closes or switches, so the camera light never stays on. Follows Safari's rules on iPhone:
// one camera at a time, a muted inline video, and play() called once the picture arrives.
// Station snapshots feature (in-app camera). Owner: stream 4 (moments, sharing and offline).
"use client";

import { type RefObject, useEffect, useState } from "react";
import {
  type CameraFacing,
  type CameraProblem,
  cameraProblem,
  cameraRequest,
  countCameras,
  otherFacing,
} from "@/station-photos/camera-rules";
import { takePicture } from "./take-picture";

export type CameraStatus = "asking" | "live" | CameraProblem;

interface CameraResult {
  /** Which start this answers: the camera's facing and the attempt number. */
  start: string;
  status: CameraStatus;
}

function stopCamera(stream: MediaStream) {
  for (const track of stream.getTracks()) track.stop();
}

export function useCamera(video: RefObject<HTMLVideoElement | null>) {
  const [facing, setFacing] = useState<CameraFacing>("user");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<CameraResult | null>(null);
  const [cameraCount, setCameraCount] = useState(1);
  const start = `${facing}:${attempt}`;

  useEffect(() => {
    const element = video.current;
    let stream: MediaStream | null = null;
    let isCurrent = true;
    const answer = (status: CameraStatus) => isCurrent && setResult({ start, status });

    navigator.mediaDevices
      .getUserMedia(cameraRequest(facing))
      .then(async (started) => {
        stream = started;
        if (!isCurrent) return stopCamera(started);
        started.getVideoTracks()[0]?.addEventListener("ended", () => answer("failed"));
        if (element) {
          element.srcObject = started;
          await element.play().catch(() => undefined);
        }
        answer("live");
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (isCurrent) setCameraCount(countCameras(devices));
      })
      .catch((error: unknown) => answer(cameraProblem(error)));

    return () => {
      isCurrent = false;
      if (stream) stopCamera(stream);
      if (element) element.srcObject = null;
    };
  }, [video, facing, start]);

  const isMirrored = facing === "user";
  const capture = () => {
    const element = video.current;
    return element ? takePicture(element, isMirrored) : Promise.resolve(null);
  };

  return {
    status: result?.start === start ? result.status : ("asking" as CameraStatus),
    isMirrored,
    canSwitch: cameraCount >= 2,
    switchCamera: () => setFacing(otherFacing),
    tryAgain: () => setAttempt((count) => count + 1),
    capture,
  };
}
