// Snaps a part into its CAD spot: the first time a scene shows it on this page load, the part
// waits away from its place (`from`, an offset in meters) until the 3D view scrolls into
// sight, then glides in after `delay` seconds, so the stadium visibly assembles from its parts. Later visits and reduced motion
// show it in place at once. Detailed 3D landmark parts (features 11, 17).
// Owner: landmark parts (src/three/parts).
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { usePrefersReducedMotion } from "@/three/objects/motion-preferences";
import type { Triple } from "./part-kit";

interface AssembleInProps {
  /** One id per placed part, so each assembles only once per page load. */
  partKey: string;
  from: Triple;
  delay: number;
  /** Seconds the glide takes. */
  duration?: number;
  children: ReactNode;
}

const assembled = new Set<string>();
const home: Triple = [0, 0, 0];

/** True once at least a third of the 3D canvas has scrolled into view. */
function useCanvasSeen(): boolean {
  const canvas = useThree((state) => state.gl.domElement);
  const [isSeen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.33 },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvas]);
  return isSeen;
}

export function AssembleIn({ partKey, from, delay, duration = 1.4, children }: AssembleInProps) {
  const prefersStill = usePrefersReducedMotion();
  const [plays] = useState(() => !assembled.has(partKey));
  const group = useRef<Group>(null);
  const startedAt = useRef<number | null>(null);
  const isSeen = useCanvasSeen();
  const isMoving = plays && !prefersStill;
  const [startSpot] = useState<Triple>(() => (isMoving ? from : home));

  useFrame(({ clock }) => {
    const part = group.current;
    if (!isMoving || !isSeen || !part || assembled.has(partKey)) return;
    startedAt.current ??= clock.elapsedTime;
    const progress = Math.min(
      1,
      Math.max(0, (clock.elapsedTime - startedAt.current - delay) / duration),
    );
    const remaining = (1 - progress) ** 3;
    part.position.set(from[0] * remaining, from[1] * remaining, from[2] * remaining);
    if (progress === 1) assembled.add(partKey);
  });

  return (
    <group ref={group} position={startSpot}>
      {children}
    </group>
  );
}
