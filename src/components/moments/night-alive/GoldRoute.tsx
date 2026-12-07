// The graduate's whole night as one gold ribbon on the ground, from their lot through the
// bus ride, the gate and their chair, around the procession route and out to their family.
// The part already lived glows bright; what is still ahead shimmers faintly toward them. The
// ribbon keeps a readable width from over the campus down to the stage.
// Part of "the whole night, alive" (features 10, 18 to 24). Owner: stream 4 (moments).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  type ShaderMaterial,
} from "three";
import type { GroundPoint } from "@/contracts/data-files";
import { tidyPath } from "@/components/moments/night-film/night-path";
import { cameraDistance } from "./camera-distance";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { nightLook } from "./night-look";
import { newYourSpot, placeYou } from "./your-spot";
import { useGlowPoints } from "./use-glow-points";

const vertexShader = /* glsl */ `
  uniform float width;
  attribute vec2 side;
  attribute float along;
  attribute float edge;
  varying float vAlong;
  varying float vEdge;
  void main() {
    vAlong = along;
    vEdge = edge;
    vec3 spot = position + vec3(side.x, 0.0, side.y) * width * 0.5 * edge;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(spot, 1.0);
  }
`;
const fragmentShader = /* glsl */ `
  uniform vec3 gold;
  uniform float walked;
  uniform float time;
  varying float vAlong;
  varying float vEdge;
  void main() {
    float soft = 1.0 - vEdge * vEdge;
    float lived = step(vAlong, walked);
    float shimmer = 0.18 + 0.22 * step(0.55, fract(vAlong / 18.0 - time * 0.6));
    float light = mix(shimmer, 1.6, lived) * soft;
    gl_FragColor = vec4(gold * light, 1.0);
  }
`;

/** A strip along the route: two vertices per point, with the side to push them toward. */
function ribbon(points: GroundPoint[], height: number): BufferGeometry {
  const [positions, sides, alongs, edges, indices] = [[], [], [], [], []] as number[][];
  let along = 0;
  points.forEach(([x, z], index) => {
    const [nextX, nextZ] = points[Math.min(index + 1, points.length - 1)];
    const [previousX, previousZ] = points[Math.max(index - 1, 0)];
    if (index > 0) along += Math.hypot(x - previousX, z - previousZ);
    const length = Math.hypot(nextX - previousX, nextZ - previousZ) || 1;
    const [sideX, sideZ] = [-(nextZ - previousZ) / length, (nextX - previousX) / length];
    for (const edge of [-1, 1]) {
      positions.push(x, height, z);
      sides.push(sideX, sideZ);
      alongs.push(along);
      edges.push(edge);
    }
    if (index > 0)
      indices.push(
        index * 2 - 2,
        index * 2,
        index * 2 - 1,
        index * 2 - 1,
        index * 2,
        index * 2 + 1,
      );
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("side", new Float32BufferAttribute(sides, 2));
  geometry.setAttribute("along", new Float32BufferAttribute(alongs, 1));
  geometry.setAttribute("edge", new Float32BufferAttribute(edges, 1));
  geometry.setIndex(indices);
  return geometry;
}

const you = newYourSpot();
const gold = new Color(nightLook.gold);

export function GoldRoute({ night, clock }: { night: NightAlive; clock: NightClock }) {
  const route = night.you;
  const geometry = useMemo(() => (route ? ribbon(tidyPath(route.route), 1.1) : null), [route]);
  const uniforms = useMemo(
    () => ({
      gold: { value: gold.clone() },
      width: { value: 4 },
      walked: { value: 0 },
      time: { value: 0 },
    }),
    [],
  );
  const beacon = useGlowPoints(1);
  const material = useRef<ShaderMaterial>(null);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  useFrame(({ camera, controls, clock: frameClock }) => {
    if (!route) return;
    placeYou(route, night.procession, clock.moment, you);
    const distance = cameraDistance(camera, controls);
    const shader = material.current?.uniforms;
    if (shader) {
      shader.width.value = Math.min(Math.max(distance * 0.007, 0.9), 16);
      shader.walked.value = you.routeWalked;
      shader.time.value = frameClock.elapsedTime;
    }
    if (you.activity === null) beacon.hide(0);
    else beacon.place(0, you.x, you.y + 3, you.z, gold, 1.8);
    beacon.commit(Math.min(Math.max(distance * 0.04, 4), 70));
  });

  if (!geometry) return null;
  return (
    <group>
      <mesh geometry={geometry} renderOrder={2} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <primitive object={beacon.points} />
    </group>
  );
}
