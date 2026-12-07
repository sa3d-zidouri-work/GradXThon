// Keeps what the camera frames clear of the chapter panel: on wide screens the picture moves
// away from the panel's side, on phones it moves up above the panel at the bottom. It shifts
// the lens window and zoom, not the camera, so flights and drags stay exactly as they are.
// Owner: stream 5 (3D stadium and world).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { PerspectiveCamera } from "three";

/** Half of the desktop panel and its margin, in CSS pixels (the panel is 420 wide). */
const sideShift = 230;
/** Share of the screen height the phone panel covers, halved. */
const bottomShare = 0.2;
/** Shots are framed for a wide screen; a tall phone zooms out to keep their width in view. */
const narrowZoom = (aspect: number) => (aspect >= 1 ? 1 : Math.max(0.45, aspect * 1.05));

export function PanelShift() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const controls = useThree((state) => state.controls) as CameraControls | null;

  // The camera controls own the zoom, so it is set through them.
  useEffect(() => {
    void controls?.zoomTo(narrowZoom(width / height), false);
  }, [controls, width, height]);

  useEffect(() => {
    const wide = width >= 1024;
    // Right to left: the panel sits on the right, so the picture moves left (a positive x).
    const x = wide ? sideShift : 0;
    const y = wide ? 0 : -Math.round(height * bottomShare);
    camera.setViewOffset(width, height, x, -y, width, height);
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, width, height]);

  return null;
}
