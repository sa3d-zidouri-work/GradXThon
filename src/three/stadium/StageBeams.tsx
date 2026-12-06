// Sweeping light beams from the stage truss into the night sky, like the Class 55 ceremony
// photo. Soft additive cones that fade with height; they only show during the ceremony.
// Feature 17 (ceremony-night lighting). Owner: stream 5 (3D stadium and world).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CanvasTexture, ConeGeometry, type Group } from "three";

interface StageBeamsProps {
  /** Where the truss is, in the stadium frame. */
  origin: [number, number, number];
  /** Width of the truss along z; beams are spread across it. */
  spread: number;
  beamCount: number;
  /** 0 hides the beams, 1 is full strength. */
  level: number;
}

const beamLength = 90;
const beamColors = ["#7a5cff", "#3fa0ff", "#c46bff", "#46d1ff"];

export function StageBeams({ origin, spread, beamCount, level }: StageBeamsProps) {
  const beams = useRef<(Group | null)[]>([]);
  const { geometry, fade } = useMemo(() => makeBeamParts(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      fade.dispose();
    },
    [geometry, fade],
  );

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    beams.current.forEach((beam, index) => {
      if (!beam) return;
      const offset = index * 0.9;
      beam.rotation.z = -0.35 + Math.sin(time * 0.6 + offset) * 0.35;
      beam.rotation.x = Math.sin(time * 0.45 + offset * 1.7) * 0.5;
    });
  });

  if (level <= 0) return null;
  return (
    <group position={origin}>
      {Array.from({ length: beamCount }, (_, index) => {
        const z = beamCount === 1 ? 0 : -spread / 2 + (spread * index) / (beamCount - 1);
        return (
          <group key={index} position={[0, 0, z]} ref={(beam) => (beams.current[index] = beam)}>
            <mesh geometry={geometry}>
              <meshBasicMaterial
                color={beamColors[index % beamColors.length]}
                alphaMap={fade}
                transparent
                opacity={0.22 * level}
                blending={AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** An open cone with its tip at the origin, opening upward, and a fade along its length. */
function makeBeamParts() {
  const geometry = new ConeGeometry(5, beamLength, 20, 1, true);
  geometry.rotateX(Math.PI);
  geometry.translate(0, beamLength / 2, 0);

  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    // Canvas top maps to the cone's tip: bright at the truss, fading into the sky.
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(1, "#000000");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return { geometry, fade: new CanvasTexture(canvas) };
}
