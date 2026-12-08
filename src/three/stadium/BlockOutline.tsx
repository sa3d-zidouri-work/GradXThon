// A thin white outline and a soft glass lid just above the chairs of the college block under
// the mouse, like a seat map that shows which section you are about to pick. The block's
// corners come from data/seating-layout.json through seat-layout.ts.
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
"use client";

import { Line } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from "three";
import { useBlockHover } from "./block-hover-store";
import { blockCorners, type SeatBlock } from "./seat-layout";

interface BlockOutlineProps {
  blocks: SeatBlock[];
}

/** Meters: just above the chair backs, so the rows never hide the outline. */
const lift = 1.05;

export function BlockOutline({ blocks }: BlockOutlineProps) {
  const blockId = useBlockHover((state) => state.hover?.blockId ?? null);
  const block = blocks.find((candidate) => candidate.id === blockId);
  const corners = useMemo(() => (block ? blockCorners(block, 0.45) : null), [block]);
  const fill = useMemo(() => (corners ? groundQuad(corners) : null), [corners]);
  useEffect(() => () => fill?.dispose(), [fill]);

  if (!corners || !fill) return null;
  const loop = [...corners, corners[0]].map(([x, z]) => [x, lift, z] as [number, number, number]);
  return (
    <group renderOrder={2}>
      <mesh geometry={fill}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.22}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <Line points={loop} color="#ffffff" lineWidth={2} transparent opacity={0.95} />
    </group>
  );
}

/** Two triangles over the block's four ground corners. */
function groundQuad(corners: [number, number][]): BufferGeometry {
  const [a, b, c, d] = corners.map(([x, z]) => [x, lift, z]);
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute([...a, ...c, ...b, ...a, ...d, ...c], 3),
  );
  return geometry;
}
