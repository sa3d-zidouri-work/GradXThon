// Flies the 3D camera by a blueprint camera held in a ref: whoever owns the ref (the station
// map's flight, the night film's timeline) writes the camera it wants, and every frame this
// places the scene's controls there. Lives inside a WorldCanvas.
// Every map in 3D (features 16, 28). Owner: landmark parts (src/three/miniature).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import { PerspectiveCamera } from "three";
import type { BlueprintCamera } from "@/components/blueprint/blueprint-camera";
import { poseFor } from "./miniature-camera";

export function MiniatureCamera({ cameraRef }: { cameraRef: RefObject<BlueprintCamera | null> }) {
  const controls = useThree((state) => state.controls) as CameraControls | null;
  const placed = useRef<BlueprintCamera | null>(null);
  const placedAspect = useRef(0);

  useFrame(({ camera, size }) => {
    const wanted = cameraRef.current;
    const aspect = size.width / Math.max(1, size.height);
    if (!controls || !wanted || (wanted === placed.current && aspect === placedAspect.current))
      return;
    const fov = camera instanceof PerspectiveCamera ? camera.fov : 40;
    const { position, target } = poseFor(wanted, aspect, fov);
    controls.setLookAt(...position, ...target, false);
    placed.current = wanted;
    placedAspect.current = aspect;
  });

  return null;
}
