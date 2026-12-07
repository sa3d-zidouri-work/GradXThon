// A slow drift around the stadium while nobody touches it, so wide chapters feel alive like
// a film. It waits a moment after each camera flight and after every drag.
// Feature 11. Owner: stream 5 (3D stadium and world).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/** Radians per second. */
const driftSpeed = 0.045;
const restMs = 2600;

export function AutoOrbit({ enabled, restartKey }: { enabled: boolean; restartKey: string }) {
  const controls = useThree((state) => state.controls) as CameraControls | null;
  const lastTouch = useRef(0);

  useEffect(() => {
    lastTouch.current = performance.now();
    if (!controls) return;
    const wake = () => (lastTouch.current = performance.now());
    controls.addEventListener("control", wake);
    return () => controls.removeEventListener("control", wake);
  }, [controls, restartKey]);

  useFrame((_, delta) => {
    if (!enabled || !controls) return;
    if (performance.now() - lastTouch.current < restMs) return;
    void controls.rotate(delta * driftSpeed, 0, true);
  });

  return null;
}
