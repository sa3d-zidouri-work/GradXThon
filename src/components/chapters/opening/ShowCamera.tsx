// Flies the camera through the opening: far above in the dark, the wide shot as the lights
// come on, then the dive to just behind the graduate's chair. Once landed it hands the camera
// to the scene's orbit controls, so the person can turn the stadium from there.
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { cameraAt, cameraPoses, openingCues } from "./opening-script";

interface ShowCameraProps {
  seat: [number, number];
  secondsNow: () => number;
  /** Called once, on the first frame drawn, so the show starts when there is a picture. */
  onFirstFrame: () => void;
}

export function ShowCamera({ seat, secondsNow, onFirstFrame }: ShowCameraProps) {
  const hasDrawn = useRef(false);
  const hasLanded = useRef(false);

  useFrame((state) => {
    if (!hasDrawn.current) {
      hasDrawn.current = true;
      onFirstFrame();
    }
    if (hasLanded.current) return;
    const seconds = secondsNow();
    const poses = cameraPoses(seat, state.size.width / state.size.height);
    const { position, target } = cameraAt(seconds, poses);
    state.camera.position.set(...position);
    state.camera.lookAt(...target);
    const controls = state.controls as CameraControls | null;
    if (!controls) return;
    controls.enabled = false;
    if (seconds < openingCues.diveEnd) return;
    hasLanded.current = true;
    void controls.setLookAt(...position, ...target, false);
    controls.enabled = true;
    void controls.rotate(0.18, 0.02, true);
  });

  return null;
}
