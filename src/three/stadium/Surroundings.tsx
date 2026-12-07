// The ground around the stadium when it is shown on its own (the campus scene draws its own
// ground instead): the paved plaza out to the perimeter fence, the fence itself and a ring of
// date palms (the palm part) like the Google Earth views. By day the ground takes the campus
// scene's sand color, so both scenes match in light mode. Feature 11 (miniature look, 17).
// Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, type InstancedMesh, Object3D } from "three";
import { palmShape } from "@/three/parts/palm/palm-shape";
import { useWorldSettings } from "@/three/world/world-settings";
import { pointsAlongOval } from "./oval-path";
import { layFlat, ovalLine, ovalShape } from "./oval-shapes";
import { halfStraight, perimeterRadius } from "./stadium-shape";

const palmRingRadius = perimeterRadius - 5;
const palmSpacing = 10;

/** Ground and plaza colors by day (the campus scene's sand) and by night. */
const groundColors = {
  ground: { day: "#b5aa8c", night: "#6e6555" },
  plaza: { day: "#a29d94", night: "#5f5c57" },
};

function colorAt(colors: { day: string; night: string }, night: number): Color {
  return new Color(colors.day).lerp(new Color(colors.night), night);
}

export function Surroundings() {
  const parts = useMemo(
    () => ({
      plaza: ovalShape(perimeterRadius),
      fence: ovalLine(perimeterRadius),
      palms: pointsAlongOval(halfStraight, palmRingRadius, palmSpacing),
    }),
    [],
  );
  const palmPart = palmShape();
  const { night } = useWorldSettings().lighting;
  const ground = useMemo(() => colorAt(groundColors.ground, night), [night]);
  const plaza = useMemo(() => colorAt(groundColors.plaza, night), [night]);
  const trunks = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);

  useEffect(() => () => parts.fence.dispose(), [parts]);

  useLayoutEffect(() => {
    const placer = new Object3D();
    parts.palms.forEach((palm, index) => {
      const height = 6 + ((index * 7) % 5) * 0.5;
      placer.position.set(palm.x, 0, palm.z);
      placer.rotation.set(0, 0, 0);
      placer.scale.set(1, height, 1);
      placer.updateMatrix();
      trunks.current?.setMatrixAt(index, placer.matrix);
      placer.position.set(palm.x, height, palm.z);
      placer.rotation.set(0, index * 1.3, 0);
      placer.scale.set(1.3, 1.3, 1.3);
      placer.updateMatrix();
      crowns.current?.setMatrixAt(index, placer.matrix);
    });
    [trunks.current, crowns.current].forEach((mesh) => {
      if (!mesh) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    });
  }, [parts]);

  return (
    <group>
      <mesh rotation={layFlat} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[900, 64]} />
        <meshStandardMaterial color={ground} roughness={1} />
      </mesh>
      <mesh rotation={layFlat} position={[0, -0.05, 0]} receiveShadow>
        <shapeGeometry args={[parts.plaza, 64]} />
        <meshStandardMaterial color={plaza} roughness={0.95} />
      </mesh>
      <lineLoop geometry={parts.fence} position={[0, 1.2, 0]}>
        <lineBasicMaterial color="#c9ccd6" />
      </lineLoop>
      <instancedMesh ref={trunks} args={[undefined, undefined, parts.palms.length]} castShadow>
        <primitive object={palmPart.trunk} attach="geometry" />
        <meshStandardMaterial color="#7a5a3a" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, parts.palms.length]} castShadow>
        <primitive object={palmPart.crown} attach="geometry" />
        <meshStandardMaterial color="#3f6b3a" roughness={0.9} side={DoubleSide} />
      </instancedMesh>
    </group>
  );
}
