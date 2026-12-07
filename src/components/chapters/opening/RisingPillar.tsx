// The gold light pillar that shoots up from the graduate's chair the moment the follow spot
// finds it (the same pillar family uses to spot them on ceremony night).
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { LightPillar } from "@/three/stadium/LightPillar";
import { openingCues } from "./opening-script";

/** Seconds the pillar takes to reach full height. */
const riseSeconds = 0.6;

interface RisingPillarProps {
  seat: [number, number];
  secondsNow: () => number;
}

export function RisingPillar({ seat, secondsNow }: RisingPillarProps) {
  const rise = useRef<Group>(null);

  useFrame(() => {
    const progress = Math.min(1, (secondsNow() - openingCues.seatFound) / riseSeconds);
    rise.current?.scale.set(1, Math.max(0.001, 1 - (1 - progress) ** 3), 1);
  });

  return (
    <group ref={rise} position={[seat[0], 0, seat[1]]}>
      <LightPillar position={[0, 0]} height={45} />
    </group>
  );
}
