// Warm street lamps along every campus road, so the miniature campus reads at night the way
// it looks on ceremony night. One draw call for all lamps. Feature 16 (night look).
// Owner: stream 7 (campus, buses and exit).
"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D, type InstancedMesh } from "three";
import type { CampusFile, GroundPoint } from "@/contracts/data-files";
import { pathLength, pointAlongPath } from "./ground-geometry";

const metersBetweenLamps = 36;
const lampHeight = 7;

type Road = CampusFile["roads"][number];

/** Lamp spots on both edges of each road, every few dozen meters. */
function lampSpots(roads: Road[]): GroundPoint[] {
  return roads.flatMap((road) => {
    const length = pathLength(road.path);
    const count = Math.floor(length / metersBetweenLamps);
    return Array.from({ length: count }, (_, index): GroundPoint => {
      const { point, heading } = pointAlongPath(road.path, (index + 0.5) * metersBetweenLamps);
      const side = (index % 2 === 0 ? 1 : -1) * (road.width / 2 + 1.5);
      return [point[0] + Math.sin(heading) * side, point[1] + Math.cos(heading) * side];
    });
  });
}

export function StreetLamps({ roads }: { roads: Road[] }) {
  const spots = useMemo(() => lampSpots(roads), [roads]);
  const glows = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const spot = new Object3D();
    spots.forEach(([x, z], index) => {
      spot.position.set(x, lampHeight, z);
      spot.updateMatrix();
      glows.current?.setMatrixAt(index, spot.matrix);
    });
    if (glows.current) glows.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  if (spots.length === 0) return null;
  return (
    <instancedMesh ref={glows} args={[undefined, undefined, spots.length]}>
      <sphereGeometry args={[1.4, 8, 6]} />
      {/* Brighter than white so the bloom makes each lamp glow. */}
      <meshBasicMaterial color={[2.4, 1.8, 1.0]} toneMapped={false} />
    </instancedMesh>
  );
}
