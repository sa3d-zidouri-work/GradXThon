// The camera in the graduate's own chair: it stays at their eye height and turns smoothly
// toward wherever the gaze points (phone tilt or drag). It takes the camera from the scene's
// orbit controls while it is on. Part of "look around from your seat". Owner: stream 4.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { Quaternion } from "three";
import type { Vec3 } from "@/contracts/scene";
import { gazeTarget, type GazeState } from "./seat-gaze";

/** How quickly the head catches up with the phone, per second. */
const followRate = 10;
const target = new Quaternion();

interface SeatGazeCameraProps {
  eye: Vec3;
  gaze: RefObject<GazeState>;
}

export function SeatGazeCamera({ eye, gaze }: SeatGazeCameraProps) {
  useFrame((state, delta) => {
    const controls = state.controls as CameraControls | null;
    if (controls) controls.enabled = false;
    state.camera.position.set(...eye);
    gazeTarget(gaze.current, target);
    state.camera.quaternion.slerp(target, 1 - Math.exp(-delta * followRate));
  });
  return null;
}
