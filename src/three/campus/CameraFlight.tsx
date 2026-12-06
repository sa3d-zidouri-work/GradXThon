// Flies the camera to a campus stop with the shared camera controls, and tells the scene when
// the person grabs the view so the tour stops and leaves them in charge.
// Feature 16. Owner: stream 7 (campus, buses and exit).
"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { CameraShot } from "@/contracts/scene";

/** The part of drei's CameraControls the flight uses (WorldCanvas makes it the default). */
interface FlyingControls {
  setLookAt: (...positionTargetAndAnimate: [...number[], boolean]) => unknown;
}

function canFly(controls: unknown): controls is FlyingControls {
  return typeof (controls as Partial<FlyingControls> | null)?.setLookAt === "function";
}

interface CameraFlightProps {
  stop: CameraShot;
  onGrab: () => void;
}

export function CameraFlight({ stop, onGrab }: CameraFlightProps) {
  const controls = useThree((state) => state.controls);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    if (canFly(controls)) controls.setLookAt(...stop.position, ...stop.target, true);
  }, [controls, stop]);

  useEffect(() => {
    canvas.addEventListener("pointerdown", onGrab);
    canvas.addEventListener("wheel", onGrab, { passive: true });
    return () => {
      canvas.removeEventListener("pointerdown", onGrab);
      canvas.removeEventListener("wheel", onGrab);
    };
  }, [canvas, onGrab]);

  return null;
}
