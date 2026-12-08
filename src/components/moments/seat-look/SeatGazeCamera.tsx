// The camera in the graduate's chair: it stays at their eye height and turns smoothly toward
// wherever the gaze points (phone tilt or drag). When they pick another seat it glides there,
// rising over the chairs on the way. It takes the camera from the scene's orbit controls
// while it is on. Part of "look around from your seat". Owner: stream 4.
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import { Quaternion, Vector3 } from "three";
import type { Vec3 } from "@/contracts/scene";
import { gazeTarget, type GazeState } from "./seat-gaze";

/** How quickly the head catches up with the phone, per second. */
const followRate = 10;
/** How quickly the camera glides to a newly picked seat, per second. */
const glideRate = 2.2;
/** How high the glide rises over the chairs, per meter still to go. */
const glideArc = 0.18;
const target = new Quaternion();
const seat = new Vector3();

interface SeatGazeCameraProps {
  eye: Vec3;
  gaze: RefObject<GazeState>;
}

export function SeatGazeCamera({ eye, gaze }: SeatGazeCameraProps) {
  const at = useRef<Vector3 | null>(null);
  useFrame((state, delta) => {
    const controls = state.controls as CameraControls | null;
    if (controls) controls.enabled = false;
    seat.set(...eye);
    if (!at.current) at.current = seat.clone();
    const glide = at.current;
    glide.lerp(seat, 1 - Math.exp(-delta * glideRate));
    const toGo = Math.hypot(seat.x - glide.x, seat.z - glide.z);
    state.camera.position.set(glide.x, glide.y + toGo * glideArc, glide.z);
    gazeTarget(gaze.current, target);
    state.camera.quaternion.slerp(target, 1 - Math.exp(-delta * followRate));
  });
  return null;
}
