// Flies the camera through the opening: far above in the dark, the wide shot as the lights
// come on, then the dive to just behind the graduate's chair. Once landed it hands the camera
// to the scene's orbit controls, so the person can turn the stadium from there. The show clock
// starts only once every shader is compiled and the picture is steady, so the first seconds
// never stutter or jump ahead.
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { cameraAt, cameraPoses, openingCues } from "./opening-script";

interface ShowCameraProps {
  seat: [number, number];
  secondsNow: () => number;
  /** Called once, when the picture is ready and steady, so the show starts on it. */
  onFirstFrame: () => void;
}

/** Steady frames drawn after compiling before the show starts. */
const steadyFrames = 2;
/** The show starts after this long at the latest, even if compiling is still going. */
const longestWaitMs = 2500;

export function ShowCamera({ seat, secondsNow, onFirstFrame }: ShowCameraProps) {
  const waitingSince = useRef<number | null>(null);
  const framesReady = useRef<number | null>(null);
  const hasStarted = useRef(false);
  const hasLanded = useRef(false);

  useFrame((state) => {
    if (waitingSince.current === null) {
      waitingSince.current = performance.now();
      void state.gl
        .compileAsync(state.scene, state.camera)
        .catch(() => undefined)
        .then(() => {
          framesReady.current = 0;
        });
    }
    if (!hasStarted.current) {
      if (framesReady.current !== null) framesReady.current += 1;
      const isSteady = (framesReady.current ?? 0) > steadyFrames;
      if (isSteady || performance.now() - waitingSince.current > longestWaitMs) {
        hasStarted.current = true;
        onFirstFrame();
      }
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
