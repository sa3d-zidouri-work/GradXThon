// The showroom turntable: after a few quiet seconds on a scene's overview, the camera drifts
// slowly around the scene's centre, so the stadium never sits still. Any drag, pinch or scroll
// stops it, and it waits for quiet again before it drifts on.
// Features 11 and 17 (a living 3D view). Owner: stream 5 (3D stadium and world).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";

/** Seconds without a touch before the drift starts. */
const quietSeconds = 4;
/** How fast it drifts: a full turn takes about two minutes. */
const turnPerSecond = (3 * Math.PI) / 180;

export function useIdleOrbit(controls: RefObject<CameraControls | null>, isOn: boolean) {
  const quietSince = useRef(0);

  useEffect(() => {
    quietSince.current = performance.now();
    const rig = controls.current;
    if (!rig) return;
    const wake = () => {
      quietSince.current = performance.now();
    };
    const events = ["controlstart", "control", "controlend"] as const;
    events.forEach((name) => rig.addEventListener(name, wake));
    return () => events.forEach((name) => rig.removeEventListener(name, wake));
  }, [controls, isOn]);

  useFrame((_, delta) => {
    const rig = controls.current;
    if (!isOn || !rig || performance.now() - quietSince.current < quietSeconds * 1000) return;
    // A long frame (a tab coming back) moves it no more than a tenth of a second's worth.
    void rig.rotate(turnPerSecond * Math.min(delta, 0.1), 0, false);
  });
}
