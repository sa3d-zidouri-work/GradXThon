// The camera controls of every 3D scene: drag to orbit, pinch or scroll to zoom, and smooth
// flights between named views, shaped like the presentation's camera (use-camera-flight.ts).
// With reduced motion or easy-read the camera cuts to the new view instead. A scene can ask
// for the idle drift around its overview (use-idle-orbit.ts). The controls are
// the scene's default controls, so any scene can also call
// useThree((state) => state.controls).setLookAt(...) itself.
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
"use client";

import { CameraControls } from "@react-three/drei";
import { useEffect, useRef } from "react";
import type { CameraShot } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";
import { usePrefersReducedMotion } from "@/three/objects/motion-preferences";
import { placeCamera, useCameraFlight } from "./use-camera-flight";
import { useIdleOrbit } from "./use-idle-orbit";

interface CameraRigProps {
  /** The view the scene opens on. */
  shot: CameraShot;
  /** When set or changed, the camera flies here. */
  view?: CameraShot | null;
  /** Drift slowly around the overview while nobody touches it. */
  idleOrbit?: boolean;
}

export function CameraRig({ shot, view, idleOrbit = false }: CameraRigProps) {
  const controls = useRef<CameraControls>(null);
  const goal = view ?? shot;
  const shown = useRef<CameraShot | null>(null);
  const prefersLessMotion = usePrefersReducedMotion();
  const isEasyRead = useJourneyStore((state) => state.easyRead);
  const fly = useCameraFlight(controls);
  useIdleOrbit(controls, idleOrbit && !view && !prefersLessMotion && !isEasyRead);

  useEffect(() => {
    const rig = controls.current;
    if (!rig || shown.current === goal) return;
    if (shown.current && !prefersLessMotion && !isEasyRead) fly(goal);
    else placeCamera(rig, goal);
    shown.current = goal;
  }, [goal, prefersLessMotion, isEasyRead, fly]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={0.05}
      maxDistance={900}
      maxPolarAngle={Math.PI / 2.05}
      smoothTime={0.7}
      // A drag turns the camera with a little weight, like a game camera: it follows the hand
      // smoothly instead of copying every jitter, and settles after release.
      draggingSmoothTime={0.22}
      dollyToCursor
    />
  );
}
