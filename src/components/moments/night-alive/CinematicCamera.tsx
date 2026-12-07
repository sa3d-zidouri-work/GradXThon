// Flies the shared camera controls along the living night's film path on the night's clock,
// with the controls' own damping, so the flight from the campus into the stadium is smooth
// at any playback speed. While the person drags or zooms, the film camera waits; the page
// offers to hand it back. Wider lens on tall phone screens.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "three";
import { cameraDistance } from "./camera-distance";
import { type CameraKey, cameraAt } from "./night-camera";
import type { NightClock } from "./night-clock";

interface CinematicCameraProps {
  keys: CameraKey[];
  clock: NightClock;
  isFilming: boolean;
}

/** The whole campus fits from this far; the shared rig stops at 900 m by default. */
const farthestView = 5000;
/** Far enough to see the sky dome that travels with the camera. */
const deepestView = 9000;

export function CinematicCamera({ keys, clock, isFilming }: CinematicCameraProps) {
  useFrame(({ camera, controls, size }) => {
    const aspect = size.width / size.height;
    // Checked every frame: the shared rig sets its own lens and reach once the scene opens.
    // The near plane follows the camera's height, so roads, lots and the gold route a meter
    // above the ground stay sharp from over the whole campus.
    const lens = aspect < 1 ? 58 : 42;
    const near = Math.min(Math.max(cameraDistance(camera, controls) * 0.004, 0.3), 8);
    const isOff = (value: number, wanted: number) => Math.abs(value - wanted) > wanted * 0.1;
    if (
      camera instanceof PerspectiveCamera &&
      (camera.fov !== lens || camera.far !== deepestView || isOff(camera.near, near))
    ) {
      camera.fov = lens;
      camera.far = deepestView;
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    const rig = controls as CameraControls | null;
    if (!rig) return;
    if (rig.maxDistance !== farthestView) rig.maxDistance = farthestView;
    if (!isFilming) return;
    const { position, target } = cameraAt(keys, clock.moment, aspect);
    rig.setLookAt(...position, ...target, true);
  });

  return null;
}
