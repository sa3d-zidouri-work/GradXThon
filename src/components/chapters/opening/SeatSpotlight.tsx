// The follow spot of the opening: a visible beam from above the stage and a pool of light on
// the field that sweeps across the chairs and stops on the graduate's own. On the full tier
// it also really lights the chairs it passes. Feature 34. Owner: stream 8.
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  CylinderGeometry,
  type Mesh,
  type MeshBasicMaterial,
  Object3D,
  type SpotLight,
} from "three";
import type { Vec3 } from "@/contracts/scene";
import { makeGlowTexture } from "@/components/moments/effects/glow-texture";
import { spotAt } from "./opening-script";

interface SeatSpotlightProps {
  path: [number, number][];
  source: Vec3;
  secondsNow: () => number;
  castLight: boolean;
}

/** Radius of the pool of light on the field, in meters (about three chairs across). */
const poolRadius = 2.2;

/** A cone whose narrow end sits at the origin and whose wide end (radius 1) is 1 m along +z. */
function makeBeamGeometry(): CylinderGeometry {
  const geometry = new CylinderGeometry(1, 0.05, 1, 32, 1, true);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0, 0.5);
  return geometry;
}

/** Bright near the lamp, fading toward the field. */
function makeBeamFade(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const fade = context.createLinearGradient(0, 0, 0, 64);
    fade.addColorStop(0, "rgba(255,255,255,0.25)");
    fade.addColorStop(1, "rgba(255,255,255,1)");
    context.fillStyle = fade;
    context.fillRect(0, 0, 4, 64);
  }
  return new CanvasTexture(canvas);
}

export function SeatSpotlight({ path, source, secondsNow, castLight }: SeatSpotlightProps) {
  const beamGeometry = useMemo(() => makeBeamGeometry(), []);
  const beamFade = useMemo(() => makeBeamFade(), []);
  const glow = useMemo(() => makeGlowTexture(), []);
  const aim = useMemo(() => new Object3D(), []);
  const beam = useRef<Mesh>(null);
  const pool = useRef<Mesh>(null);
  const lamp = useRef<SpotLight>(null);

  useEffect(
    () => () => [beamGeometry, beamFade, glow].forEach((resource) => resource.dispose()),
    [beamGeometry, beamFade, glow],
  );

  useFrame(() => {
    const { point, brightness } = spotAt(secondsNow(), path);
    const [x, z] = point;
    const length = Math.hypot(x - source[0], source[1], z - source[2]);
    if (beam.current) {
      beam.current.lookAt(x, 0, z);
      beam.current.scale.set(poolRadius, poolRadius, length);
      (beam.current.material as MeshBasicMaterial).opacity = 0.32 * brightness;
    }
    if (pool.current) {
      pool.current.position.set(x, 0.08, z);
      (pool.current.material as MeshBasicMaterial).opacity = brightness;
    }
    aim.position.set(x, 0, z);
    aim.updateMatrixWorld();
    if (lamp.current) {
      lamp.current.intensity = brightness * 9;
      lamp.current.angle = Math.atan((poolRadius * 1.4) / length);
    }
  });

  return (
    <group>
      <mesh ref={beam} position={source} geometry={beamGeometry} renderOrder={2}>
        <meshBasicMaterial
          color="#fff1cf"
          alphaMap={beamFade}
          transparent
          opacity={0}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={pool} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[poolRadius * 2.8, poolRadius * 2.8]} />
        <meshBasicMaterial
          color="#fff3d6"
          map={glow}
          transparent
          opacity={0}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <primitive object={aim} />
      {castLight && (
        <spotLight
          ref={lamp}
          position={source}
          target={aim}
          intensity={0}
          decay={0}
          penumbra={0.6}
          color="#fff4dc"
        />
      )}
    </group>
  );
}
