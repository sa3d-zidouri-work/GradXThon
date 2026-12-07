// Listens for what turns the graduate's head in their chair: the phone's tilt (on phones that
// report it, after the person allowed it from a tap) and drags on the picture. Keeps it all
// in one mutable gaze the 3D camera reads every frame, so turning never re-renders the page.
// Part of "look around from your seat". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Vec3 } from "@/contracts/scene";
import { gazeToward, type GazeState } from "./seat-gaze";

/** Radians the head turns per pixel dragged. */
const dragTurn = 0.0045;

export function useSeatGaze(eye: Vec3, focus: Vec3) {
  const [start] = useState(() => gazeToward(eye, focus));
  const gaze = useRef<GazeState>({
    stageYaw: start.yaw,
    stagePitch: start.pitch,
    dragYaw: 0,
    dragPitch: 0,
    tilt: null,
    startTilt: null,
  });
  const [followsPhone, setFollowsPhone] = useState(false);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onTilt = ({ alpha, beta, gamma }: DeviceOrientationEvent) => {
      if (alpha === null || beta === null || gamma === null) return;
      const tilt = { alpha, beta, gamma, screenAngle: screen.orientation?.angle ?? 0 };
      gaze.current.tilt = tilt;
      if (gaze.current.startTilt) return;
      gaze.current.startTilt = tilt;
      setFollowsPhone(true);
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, []);

  /** Faces the stage again from however the phone is held now. */
  const lookAtStage = () => {
    gaze.current.startTilt = gaze.current.tilt;
    gaze.current.dragYaw = 0;
    gaze.current.dragPitch = 0;
  };

  const dragHandlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      lastPointer.current = { x: event.clientX, y: event.clientY };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const last = lastPointer.current;
      if (!last) return;
      gaze.current.dragYaw += (event.clientX - last.x) * dragTurn;
      gaze.current.dragPitch += (event.clientY - last.y) * dragTurn;
      lastPointer.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: () => {
      lastPointer.current = null;
    },
  };

  return { gaze, followsPhone, lookAtStage, dragHandlers };
}
