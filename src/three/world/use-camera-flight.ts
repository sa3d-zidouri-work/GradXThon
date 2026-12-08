// Flies the scene's camera controls to a new view along the presentation-style path in
// camera-flight.ts, one frame at a time. The flight gives way at once when the person drags or
// zooms, or when another part of the scene (a ride-along or a film) takes the camera.
// Features 11 and 12 (smooth flights between views). Owner: stream 5 (3D stadium and world).
"use client";

import type { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import type { CameraShot } from "@/contracts/scene";
import { flightFrame, planFlight, type FlightPlan, type LookAt } from "./camera-flight";

interface Flight {
  plan: FlightPlan;
  startedAt: number;
  /** Where this flight last put the controls, to notice anyone else moving them. */
  placed: LookAt;
}

const spare = { position: new Vector3(), target: new Vector3() };
const sameSpot = 1e-3;

/** Where the controls are now, or where they are heading when `heading` is true. */
function readLookAt(rig: CameraControls, heading: boolean): LookAt {
  rig.getPosition(spare.position, heading);
  rig.getTarget(spare.target, heading);
  const fov = rig.camera instanceof PerspectiveCamera ? rig.camera.fov : 50;
  return { position: spare.position.toArray(), target: spare.target.toArray(), fov };
}

function hasMovedSince(rig: CameraControls, placed: LookAt): boolean {
  const now = readLookAt(rig, true);
  return [0, 1, 2].some(
    (axis) =>
      Math.abs(now.position[axis] - placed.position[axis]) > sameSpot ||
      Math.abs(now.target[axis] - placed.target[axis]) > sameSpot,
  );
}

/** Puts the camera at a view straight away. */
export function placeCamera(rig: CameraControls, { position, target, fov }: LookAt): void {
  void rig.setLookAt(...position, ...target, false);
  if (rig.camera instanceof PerspectiveCamera && rig.camera.fov !== fov) {
    rig.camera.fov = fov;
    rig.camera.updateProjectionMatrix();
  }
}

/** Returns fly(shot): starts a flight from wherever the camera is to the shot. */
export function useCameraFlight(controls: RefObject<CameraControls | null>) {
  const flight = useRef<Flight | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const rig = controls.current;
    if (!rig) return;
    const giveWay = () => {
      flight.current = null;
    };
    rig.addEventListener("controlstart", giveWay);
    return () => rig.removeEventListener("controlstart", giveWay);
  }, [controls]);

  // Runs before the controls update (priority -1), so each step shows in the same frame.
  useFrame(() => {
    const current = flight.current;
    const rig = controls.current;
    if (!current || !rig) return;
    if (hasMovedSince(rig, current.placed)) {
      flight.current = null;
      return;
    }
    const progress = (performance.now() / 1000 - current.startedAt) / current.plan.duration;
    placeCamera(rig, flightFrame(current.plan, progress));
    current.placed = readLookAt(rig, true);
    if (progress >= 1) flight.current = null;
    invalidate();
  }, -2);

  return function fly(shot: CameraShot) {
    const rig = controls.current;
    if (!rig) return;
    const goal = { position: shot.position, target: shot.target, fov: shot.fov };
    flight.current = {
      plan: planFlight(readLookAt(rig, false), goal),
      startedAt: performance.now() / 1000,
      placed: readLookAt(rig, true),
    };
    invalidate();
  };
}
