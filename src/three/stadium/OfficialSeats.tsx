// The 75 VIP armchairs and the faculty chairs on the field between the stage and the graduates,
// each at its spot on the organizers' CAD seating plan and turned to face the stage.
// Feature 11. Owner: stream 5 (3D stadium and world).
"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { type BufferGeometry, type InstancedMesh, Object3D } from "three";
import { armchairShape } from "@/three/parts/armchair/armchair-shape";
import { AssembleIn } from "@/three/parts/AssembleIn";
import { makeChairGeometry } from "./chair-geometry";
import { type OfficialSeatGroup, officialSeatGroups } from "./official-seats";

/** VIP armchairs are drawn black on the plan and faculty chairs grey; the 3D keeps that. */
const chairColor = { vip: "#262a31", faculty: "#9aa1ab" } as const;

export function OfficialSeats() {
  const chair = useMemo(() => makeChairGeometry(), []);
  return (
    <group>
      {officialSeatGroups.map((group, index) => (
        <AssembleIn
          key={group.id}
          partKey={`seats-${group.id}`}
          from={[0, 14, 0]}
          delay={0.6 + index * 0.4}
        >
          <ChairGroup group={group} geometry={group.id === "vip" ? armchairShape() : chair} />
        </AssembleIn>
      ))}
    </group>
  );
}

function ChairGroup({ group, geometry }: { group: OfficialSeatGroup; geometry: BufferGeometry }) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const placer = new Object3D();
    group.chairs.forEach(([x, z], index) => {
      placer.position.set(x, 0, z);
      placer.rotation.set(0, group.heading, 0);
      placer.updateMatrix();
      mesh.current?.setMatrixAt(index, placer.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [group]);

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, group.chairs.length]} castShadow>
      <meshStandardMaterial color={chairColor[group.id]} roughness={0.65} />
    </instancedMesh>
  );
}
