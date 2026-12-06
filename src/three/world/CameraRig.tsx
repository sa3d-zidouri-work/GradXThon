// The camera controls of every 3D scene: drag to orbit, pinch or scroll to zoom, and smooth
// flights between named views. The controls are the scene's default controls, so any scene
// can also call useThree((state) => state.controls).setLookAt(...) itself.
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
"use client";

import { CameraControls } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { PerspectiveCamera } from "three";
import type { CameraShot } from "@/contracts/scene";

interface CameraRigProps {
  /** The view the scene opens on. */
  shot: CameraShot;
  /** When set or changed, the camera flies here. */
  view?: CameraShot | null;
}

export function CameraRig({ shot, view }: CameraRigProps) {
  const controls = useRef<CameraControls>(null);
  const goal = view ?? shot;
  const hasOpened = useRef(false);

  useEffect(() => {
    const rig = controls.current;
    if (!rig) return;
    const [px, py, pz] = goal.position;
    const [tx, ty, tz] = goal.target;
    rig.setLookAt(px, py, pz, tx, ty, tz, hasOpened.current);
    hasOpened.current = true;
    if (rig.camera instanceof PerspectiveCamera && rig.camera.fov !== goal.fov) {
      rig.camera.fov = goal.fov;
      rig.camera.updateProjectionMatrix();
    }
  }, [goal]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={0.05}
      maxDistance={900}
      maxPolarAngle={Math.PI / 2.05}
      smoothTime={0.7}
      dollyToCursor
    />
  );
}
