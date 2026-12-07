// How far a card leans, from -1 to 1 on each axis: from the phone's own tilt when it reports
// one, from the mouse or finger anywhere on the screen, and, after a few quiet seconds, a slow
// sway of its own so the foil keeps catching the light. Feature 26 (the graduation pass).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useReducedMotion, useSpring, type MotionValue } from "motion/react";
import { useEffect } from "react";

/** Degrees of phone tilt that lean the card all the way. */
const fullTiltDegrees = 25;
/** Milliseconds without input before the card sways by itself. */
const quietMs = 2500;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

export function useTilt(): { x: MotionValue<number>; y: MotionValue<number> } {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, { stiffness: 140, damping: 20 });
  const y = useSpring(0, { stiffness: 140, damping: 20 });

  useEffect(() => {
    let lastInputAt = performance.now();
    let level: { beta: number; gamma: number } | null = null;
    let frame = 0;

    const onPointer = (event: PointerEvent) => {
      lastInputAt = performance.now();
      x.set(clamp((event.clientX / window.innerWidth) * 2 - 1));
      y.set(clamp((event.clientY / window.innerHeight) * 2 - 1));
    };
    const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return;
      level ??= { beta, gamma };
      lastInputAt = performance.now();
      x.set(clamp((gamma - level.gamma) / fullTiltDegrees));
      y.set(clamp((beta - level.beta) / fullTiltDegrees));
    };
    const sway = (time: number) => {
      if (time - lastInputAt > quietMs) {
        x.set(Math.sin(time / 1100) * 0.6);
        y.set(Math.cos(time / 1500) * 0.35);
      }
      frame = requestAnimationFrame(sway);
    };

    window.addEventListener("pointermove", onPointer);
    window.addEventListener("deviceorientation", onOrientation);
    if (!reduceMotion) frame = requestAnimationFrame(sway);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrientation);
      cancelAnimationFrame(frame);
    };
  }, [x, y, reduceMotion]);

  return { x, y };
}
