// The sky over the living night: a dome that travels with the camera, glowing orange low in
// the west while the real sun sets over KFUPM (the sun's path from the data's location and
// the night's clock) and deepening to navy, stars that only shine above the horizon, and a
// haze that melts the far campus into it. It sits in front of the shared sky so the night
// keeps its own clock. Part of "the whole night, alive". Owner: stream 4 (moments).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BackSide,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  FogExp2,
  type Group,
  type PointsMaterial,
} from "three";
import { sunPosition } from "@/three/world/sun-position";
import type { NightClock } from "./night-clock";
import { nightLook } from "./night-look";
import { evenScatter } from "./path-track";

interface NightSkyProps {
  clock: NightClock;
  latitude: number;
  longitude: number;
}

const vertexShader = /* glsl */ `
  varying vec3 direction;
  void main() {
    direction = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = /* glsl */ `
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 glow;
  varying vec3 direction;
  void main() {
    float height = clamp(direction.y, 0.0, 1.0);
    vec3 sky = mix(horizon, zenith, pow(height, 0.5));
    float band = exp(-abs(direction.y) * 9.0);
    gl_FragColor = vec4(sky + glow * band * 0.35, 1.0);
  }
`;

const skyRadius = 4000;
const starCount = 1400;

function starField(): BufferGeometry {
  const positions: number[] = [];
  for (let index = 0; index < starCount; index++) {
    const height = 0.06 + 0.94 * evenScatter(index * 7 + 2);
    const turn = Math.PI * 2 * evenScatter(index * 13 + 5);
    const across = Math.sqrt(1 - height * height);
    positions.push(Math.cos(turn) * across, height, Math.sin(turn) * across);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      positions.map((value) => value * (skyRadius - 200)),
      3,
    ),
  );
  return geometry;
}

const palette = {
  zenith: [new Color(nightLook.dusk.zenith), new Color(nightLook.night.zenith)],
  horizon: [new Color(nightLook.dusk.horizon), new Color(nightLook.night.horizon)],
  glow: [new Color(nightLook.dusk.glow), new Color(nightLook.night.glow)],
} as const;

export function NightSky({ clock, latitude, longitude }: NightSkyProps) {
  const dome = useRef<Group>(null);
  const stars = useMemo(() => starField(), []);
  const fog = useMemo(() => new FogExp2(nightLook.night.horizon, nightLook.fogDensity), []);
  const uniforms = useMemo(
    () => ({
      zenith: { value: new Color() },
      horizon: { value: new Color() },
      glow: { value: new Color() },
    }),
    [],
  );
  const starLight = useRef<PointsMaterial>(null);

  useEffect(() => () => stars.dispose(), [stars]);

  useFrame(({ camera, scene }) => {
    // The shared canvas sets its own fog; the living night keeps its haze.
    if (scene.fog !== fog) scene.fog = fog;
    const elevation = sunPosition(clock.moment, latitude, longitude).elevationDeg;
    const dark = Math.min(Math.max((6 - elevation) / 18, 0), 1);
    uniforms.zenith.value.lerpColors(...palette.zenith, dark);
    uniforms.horizon.value.lerpColors(...palette.horizon, Math.pow(dark, 0.7));
    uniforms.glow.value.lerpColors(...palette.glow, dark);
    // The haze stays navy; only the sky over the horizon keeps the sunset's warmth.
    fog.color.lerpColors(palette.horizon[1], palette.horizon[0], 0.18 * (1 - dark));
    if (starLight.current) starLight.current.opacity = 0.9 * dark;
    dome.current?.position.copy(camera.position);
  });

  return (
    <group ref={dome}>
      <mesh scale={skyRadius} renderOrder={-0.5}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          side={BackSide}
          depthWrite={false}
          depthTest={false}
          fog={false}
        />
      </mesh>
      <points geometry={stars} renderOrder={-0.4}>
        <pointsMaterial
          ref={starLight}
          color="#dfe8ff"
          size={1.6}
          sizeAttenuation={false}
          transparent
          depthWrite={false}
          fog={false}
        />
      </points>
    </group>
  );
}
