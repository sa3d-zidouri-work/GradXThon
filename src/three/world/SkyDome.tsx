// The sky around every scene: a big dome shaded from the horizon color up to the zenith
// color, with stars that come out at night. Feature 17 (and 44, the living sky).
// Owner: stream 5 (3D stadium and world).
"use client";

import { Stars } from "@react-three/drei";
import { useMemo } from "react";
import { BackSide, Color } from "three";

interface SkyDomeProps {
  zenith: string;
  horizon: string;
  /** 0 hides the stars, 1 shows them all. */
  starLevel: number;
}

const vertexShader = /* glsl */ `
  varying float height;
  void main() {
    height = normalize(position).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 zenith;
  uniform vec3 horizon;
  varying float height;
  void main() {
    float blend = pow(clamp(height, 0.0, 1.0), 0.55);
    gl_FragColor = vec4(mix(horizon, zenith, blend), 1.0);
  }
`;

export function SkyDome({ zenith, horizon, starLevel }: SkyDomeProps) {
  const uniforms = useMemo(
    () => ({ zenith: { value: new Color(zenith) }, horizon: { value: new Color(horizon) } }),
    [zenith, horizon],
  );

  return (
    <group>
      <mesh scale={2400} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          side={BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {starLevel > 0.05 && (
        <Stars
          radius={900}
          depth={400}
          count={Math.round(2500 * starLevel)}
          factor={5}
          saturation={0}
          fade
        />
      )}
    </group>
  );
}
