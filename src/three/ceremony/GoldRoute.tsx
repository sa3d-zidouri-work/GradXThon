// The graduate's way from the gate to their chair as a glowing gold line, drawn over the
// stands so it is never hidden, with dashes that flow toward the seat, a light that walks it,
// and a ring at each end. Feature 11. Owner: stream 5 (3D stadium and world).
"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Vector3, type Mesh } from "three";
import type { GroundPoint } from "@/contracts/data-files";

const gold = "#f2b93b";
const lift = 0.35;
/** Meters the walking light covers each second. */
const lightSpeed = 26;

export function GoldRoute({ points }: { points: GroundPoint[] }) {
  const line = useRef<{ material: { dashOffset: number } } | null>(null);
  const light = useRef<Mesh>(null);
  const path = useMemo(() => points.map(([x, z]) => new Vector3(x, lift, z)), [points]);
  const curve = useMemo(() => new CatmullRomCurve3(path, false, "catmullrom", 0.05), [path]);
  const length = useMemo(() => curve.getLength(), [curve]);
  const walked = useRef(0);

  useFrame((_, delta) => {
    if (line.current) line.current.material.dashOffset -= delta * 6;
    walked.current = (walked.current + delta * lightSpeed) % (length + 20);
    const at = Math.min(1, walked.current / length);
    if (light.current) curve.getPointAt(at, light.current.position);
  });

  if (path.length < 2) return null;
  const start = path[0];
  const end = path[path.length - 1];

  return (
    <group renderOrder={10}>
      <Line points={path} color={gold} lineWidth={9} transparent opacity={0.18} depthTest={false} />
      <Line
        ref={line as never}
        points={path}
        color={gold}
        lineWidth={3.2}
        dashed
        dashSize={2.2}
        gapSize={1.4}
        depthTest={false}
      />
      <mesh ref={light} renderOrder={11}>
        <sphereGeometry args={[0.9, 16, 16]} />
        <meshBasicMaterial color="#fff4cf" depthTest={false} transparent />
      </mesh>
      <EndRing at={start} radius={3.2} />
      <EndRing at={end} radius={1.6} />
    </group>
  );
}

function EndRing({ at, radius }: { at: Vector3; radius: number }) {
  const ring = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const pulse = 1 + 0.18 * Math.sin(clock.elapsedTime * 3);
    ring.current?.scale.set(pulse, pulse, pulse);
  });
  return (
    <mesh ref={ring} position={[at.x, lift, at.z]} rotation-x={-Math.PI / 2} renderOrder={11}>
      <ringGeometry args={[radius * 0.72, radius, 48]} />
      <meshBasicMaterial color={gold} depthTest={false} transparent opacity={0.95} />
    </mesh>
  );
}
