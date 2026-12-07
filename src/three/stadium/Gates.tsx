// The four stadium gates from data/seating-layout.json, each the detailed gate part (pillars,
// lintel, canopy, turnstiles, open leaves, fence) with a lit band and the gate number, so
// people can match the gate on their card to the model. Feature 11 (and 9, 18).
// Owner: stream 5 (3D stadium and world); the gate part: src/three/parts.
"use client";

import type { SeatingLayoutFile } from "@/contracts/data-files";
import { AssembleIn } from "@/three/parts/AssembleIn";
import { GateHouse } from "@/three/parts/gate/GateHouse";

interface GatesProps {
  gates: SeatingLayoutFile["gates"];
  /** The gate on the graduate's card glows gold. */
  highlightGateId?: number;
  nightGlow: number;
}

export function Gates({ gates, highlightGateId, nightGlow }: GatesProps) {
  return (
    <group>
      {gates.map((gate) => {
        const [x, z] = gate.position;
        const facing = Math.atan2(-x, -z);
        const isYours = gate.id === highlightGateId;
        const color = isYours ? "#f5c542" : "#3fae6a";
        return (
          <group key={gate.id} position={[x, 0, z]} rotation={[0, facing, 0]}>
            <AssembleIn partKey={`gate-${gate.id}`} from={[0, 20, 0]} delay={1 + gate.id * 0.2}>
              <GateHouse
                gateNumber={gate.id}
                bandColor={color}
                bandGlow={0.3 + nightGlow * (isYours ? 2.2 : 1)}
                nightGlow={nightGlow}
              />
            </AssembleIn>
          </group>
        );
      })}
    </group>
  );
}
