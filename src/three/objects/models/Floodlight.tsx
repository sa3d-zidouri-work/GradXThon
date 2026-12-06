// Station 5 (rehearsal): a stadium floodlight warming up lamp by lamp over a patch of field
// with the rehearsal chairs. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  DoubleSide,
  Quaternion,
  Vector3,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";
import { ClayMaterial, GlowMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress } from "./model-props";

const lampHead = new Vector3(-0.4, 1.62, -0.35);
const beamTarget = new Vector3(0.3, 0, 0.35);
const lamps = Array.from({ length: 12 }, (_, index) => ({
  x: -0.24 + (index % 4) * 0.16,
  y: 0.14 - Math.floor(index / 4) * 0.14,
}));
const chairs = Array.from({ length: 8 }, (_, index) => ({
  x: 0.05 + (index % 4) * 0.16,
  z: 0.2 + Math.floor(index / 4) * 0.2,
}));

/** How bright lamp `index` is at loop progress 0..1: on one by one, hold, then fade. */
function lampPower(progress: number, index: number): number {
  const switchOn = Math.min(Math.max((progress - 0.1 - index * 0.025) / 0.05, 0), 1);
  const fade = progress > 0.85 ? 1 - (progress - 0.85) / 0.15 : 1;
  return switchOn * fade;
}

export function Floodlight() {
  const lampGlows = useRef<MeshStandardMaterial[]>([]);
  const beamRef = useRef<MeshBasicMaterial>(null);
  const beam = useMemo(() => {
    const direction = lampHead.clone().sub(beamTarget);
    return {
      length: direction.length(),
      middle: lampHead.clone().add(beamTarget).multiplyScalar(0.5),
      turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()),
    };
  }, []);

  useFrame(({ clock }) => {
    const progress = loopProgress(clock.elapsedTime, 5);
    lampGlows.current.forEach((glow, index) => {
      glow.emissiveIntensity = 0.1 + lampPower(progress, index) * 2.6;
    });
    if (beamRef.current) beamRef.current.opacity = lampPower(progress, lamps.length - 1) * 0.16;
  });

  return (
    <group>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 48]} />
        <ClayMaterial color={objectPalette.turf} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 0.95, 48]} />
        <ClayMaterial color={objectPalette.track} />
      </mesh>
      {chairs.map(({ x, z }) => (
        <mesh key={`${x}-${z}`} position={[x, 0.06, z]}>
          <boxGeometry args={[0.1, 0.12, 0.1]} />
          <ClayMaterial color={objectPalette.white} />
        </mesh>
      ))}
      <mesh position={[lampHead.x, 0.8, lampHead.z]}>
        <cylinderGeometry args={[0.035, 0.05, 1.6, 12]} />
        <ClayMaterial color={objectPalette.metal} />
      </mesh>
      <group position={lampHead} rotation={[0.55, 0.45, 0]}>
        <mesh>
          <boxGeometry args={[0.72, 0.48, 0.07]} />
          <ClayMaterial color={objectPalette.ink} />
        </mesh>
        {lamps.map(({ x, y }, index) => (
          <mesh key={index} position={[x, y, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 16]} />
            <GlowMaterial
              color={objectPalette.warmLight}
              ref={(glow) => {
                if (glow) lampGlows.current[index] = glow;
              }}
            />
          </mesh>
        ))}
      </group>
      <mesh position={beam.middle} quaternion={beam.turn}>
        <coneGeometry args={[0.6, beam.length, 24, 1, true]} />
        <meshBasicMaterial
          ref={beamRef}
          color={objectPalette.warmLight}
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
          side={DoubleSide}
        />
      </mesh>
    </group>
  );
}
