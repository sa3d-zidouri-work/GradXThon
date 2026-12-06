// How a miniature moves on its stage: a slow sway on the card, and a camera push-in when it
// stands in for a chapter clip that has not arrived yet.
// Features 33 and 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Group } from "three";
import type { Vec3 } from "@/contracts/scene";

/** Turns the model gently left and right, like a toy on a turntable. */
export function Sway({ children }: { children: ReactNode }) {
  const groupRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.45;
  });
  return <group ref={groupRef}>{children}</group>;
}

interface CameraPushInProps {
  from: Vec3;
  to: Vec3;
  target: Vec3;
  seconds: number;
}

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

/**
 * Moves the camera from far to near over `seconds`, always facing the target, then lets go
 * so orbit controls (if any) take over from the landing spot.
 */
export function CameraPushIn({ from, to, target, seconds }: CameraPushInProps) {
  const camera = useThree((state) => state.camera);
  const hasLanded = useRef(false);
  useFrame(({ clock }) => {
    if (hasLanded.current) return;
    const linearProgress = Math.min(clock.elapsedTime / seconds, 1);
    hasLanded.current = linearProgress === 1;
    const progress = easeOutCubic(linearProgress);
    camera.position.set(
      from[0] + (to[0] - from[0]) * progress,
      from[1] + (to[1] - from[1]) * progress,
      from[2] + (to[2] - from[2]) * progress,
    );
    camera.lookAt(target[0], target[1], target[2]);
  });
  return null;
}

/** Points a still camera at the model once. */
export function CameraAim({ target }: { target: Vec3 }) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const [x, y, z] = target;
  useLayoutEffect(() => {
    camera.lookAt(x, y, z);
    invalidate();
  }, [camera, invalidate, x, y, z]);
  return null;
}
