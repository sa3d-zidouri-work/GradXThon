// Graduation caps thrown up from the bottom of the screen, spinning, then falling back.
// Feature 19 (cap toss and fireworks finale). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, type InstancedMesh, Object3D } from "three";
import { makeCapBodyGeometry, makeTasselGeometry } from "./cap-geometry";
import { between, pickOne, seededRandom } from "./random";

const GRAVITY = 19;
const CAP_COLOR = "#161b2c";

/** Narrow phone screens get fewer, smaller caps, so the toss stays a toss and not a wall. */
function fitToScreen(count: number, screenWidth: number) {
  const shown = Math.round(count * Math.min(1, Math.max(0.45, screenWidth / 45)));
  const scale = Math.min(1.3, Math.max(0.6, screenWidth / 28));
  return { shown, scale };
}

interface CapTossProps {
  count: number;
  seed: number;
  tasselColors: string[];
}

interface Throw {
  delay: number;
  start: [number, number, number];
  velocity: [number, number, number];
  spin: [number, number, number];
}

function planThrows(count: number, seed: number, halfWidth: number, bottom: number): Throw[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => ({
    delay: between(random, 0, 0.7),
    start: [between(random, -halfWidth, halfWidth), bottom - 3, between(random, -12, 6)],
    velocity: [between(random, -3, 3), between(random, 22, 33), between(random, -2, 2)],
    spin: [between(random, -6, 6), between(random, -4, 4), between(random, -6, 6)],
  }));
}

export function CapToss({ count, seed, tasselColors }: CapTossProps) {
  const bodies = useRef<InstancedMesh>(null);
  const tassels = useRef<InstancedMesh>(null);
  const { viewport } = useThree();
  const { shown, scale } = fitToScreen(count, viewport.width);
  const bodyGeometry = useMemo(() => makeCapBodyGeometry(), []);
  const tasselGeometry = useMemo(() => makeTasselGeometry(), []);
  const throws = useMemo(
    () => planThrows(shown, seed, viewport.width / 2, -viewport.height / 2),
    [shown, seed, viewport.width, viewport.height],
  );
  const pose = useMemo(() => new Object3D(), []);
  const elapsed = useRef(0);

  useEffect(() => {
    const mesh = tassels.current;
    if (!mesh) return;
    const random = seededRandom(seed + 1);
    for (let index = 0; index < shown; index++) {
      mesh.setColorAt(index, new Color(pickOne(random, tasselColors)));
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [shown, seed, tasselColors]);

  useEffect(
    () => () => [bodyGeometry, tasselGeometry].forEach((geometry) => geometry.dispose()),
    [bodyGeometry, tasselGeometry],
  );

  useFrame((_, delta) => {
    const bodyMesh = bodies.current;
    const tasselMesh = tassels.current;
    if (!bodyMesh || !tasselMesh) return;
    elapsed.current += Math.min(delta, 0.05);
    throws.forEach((capThrow, index) => {
      const time = Math.max(0, elapsed.current - capThrow.delay);
      const [x, y, z] = capThrow.start;
      const [vx, vy, vz] = capThrow.velocity;
      pose.position.set(x + vx * time, y + vy * time - 0.5 * GRAVITY * time * time, z + vz * time);
      pose.rotation.set(capThrow.spin[0] * time, capThrow.spin[1] * time, capThrow.spin[2] * time);
      pose.scale.setScalar(scale);
      pose.updateMatrix();
      bodyMesh.setMatrixAt(index, pose.matrix);
      tasselMesh.setMatrixAt(index, pose.matrix);
    });
    bodyMesh.instanceMatrix.needsUpdate = true;
    tasselMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={bodies} args={[bodyGeometry, undefined, shown]} frustumCulled={false}>
        <meshStandardMaterial color={CAP_COLOR} roughness={0.55} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={tassels} args={[tasselGeometry, undefined, shown]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.4} emissive="#3a2a00" />
      </instancedMesh>
    </>
  );
}
