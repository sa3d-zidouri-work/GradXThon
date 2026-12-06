// One small bus that drives along its line and back, sped up like a time-lapse so the whole
// route plays in a few seconds. Feature 24. Owner: stream 7 (campus, buses and exit).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { GroundPoint } from "@/contracts/data-files";
import { pathLength, pointAlongPath } from "./ground-geometry";

/** Seconds for one trip from the first stop to the last. */
const secondsPerTrip = 14;

interface MovingBusProps {
  path: GroundPoint[];
  color: string;
  /** 0 to 1: where on its round trip this bus starts, so buses on a line spread out. */
  phase: number;
}

export function MovingBus({ path, color, phase }: MovingBusProps) {
  const bus = useRef<Group>(null);
  const length = useMemo(() => pathLength(path), [path]);
  useFrame(({ clock }) => {
    if (!bus.current || length === 0) return;
    const roundTrip = (clock.elapsedTime / (secondsPerTrip * 2) + phase) % 1;
    const isReturning = roundTrip > 0.5;
    const distance = (isReturning ? 1 - roundTrip : roundTrip) * 2 * length;
    const { point, heading } = pointAlongPath(path, distance);
    bus.current.position.set(point[0], 0, point[1]);
    bus.current.rotation.y = heading + (isReturning ? Math.PI : 0);
  });
  return (
    <group ref={bus}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <boxGeometry args={[11, 3.2, 3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[5.6, 1.4, 0]}>
        <boxGeometry args={[0.2, 0.8, 2.4]} />
        <meshStandardMaterial color="#fff6d5" emissive="#fff6d5" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}
