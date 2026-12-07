// The carpet the graduates walk on: a strip along the procession route from data/procession.json,
// in the deep magenta of the carpet in the organizers' photos of the real march, so the line
// reads as a path beside the stands rather than figures crossing open ground.
// Feature 10. Owner: stream 6 (procession and figures).
"use client";

import type { GroundPoint } from "@/contracts/data-files";
import { headingToward } from "@/three/figures/figure-pose";
import { processionLook } from "./procession-look";

/** Lifts the carpet just above the track so it never flickers into it. */
const carpetLift = 0.03;

export function RouteCarpet({ route }: { route: GroundPoint[] }) {
  const { carpetWidth, carpetColor } = processionLook;
  return (
    <group>
      {route.slice(1).map((to, index) => {
        const from = route[index];
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        return (
          <mesh
            key={`${from[0]},${from[1]}`}
            position={[(from[0] + to[0]) / 2, carpetLift, (from[1] + to[1]) / 2]}
            rotation={[0, headingToward(...from, ...to), 0]}
            receiveShadow
          >
            {/* One carpet width longer, so the strips overlap at the corners. */}
            <boxGeometry args={[carpetWidth, 0.02, length + carpetWidth]} />
            <meshStandardMaterial color={carpetColor} roughness={0.95} />
          </mesh>
        );
      })}
    </group>
  );
}
