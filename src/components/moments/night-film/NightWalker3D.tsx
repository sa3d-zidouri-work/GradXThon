// The graduate in the 3D night film: a white-gold orb over a ring that pulses on the ground, a
// beam of light rising from it that reads from across the campus, and a warm light that falls
// on the roads and buildings around them. It keeps one size on screen at any height, and every
// frame it places the graduate's name tag (one element over the canvas) just above the orb.
// With reduced motion the ring and the beam hold still. Part of "your night in a minute" in 3D. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import {
  AdditiveBlending,
  Color,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type PointLight,
  type ShaderMaterial,
  Vector3,
} from "three";
import { walkerAt, type StagePlay } from "./night-film-3d";
import { beamFragmentShader, beamVertexShader } from "./night-glow-shaders";
import type { NightShot } from "./night-script";

const gold = "#f5c542";
/** Sizes in screen pixels: the group is scaled to meters every frame. */
const orbHeight = 11;
const tagHeight = 24;
const beamHeight = 150;
const lightReach = 110;
const pulseSeconds = 1.8;

interface WalkerProps {
  shots: NightShot[];
  playRef: RefObject<StagePlay | null>;
  tagRef: RefObject<HTMLDivElement | null>;
  calm: boolean;
}

export function NightWalker3D({ shots, playRef, tagRef, calm }: WalkerProps) {
  const marker = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const light = useRef<PointLight>(null);
  const beam = useRef<ShaderMaterial>(null);
  const tagPoint = useMemo(() => new Vector3(), []);
  const beamUniforms = useMemo(
    () => ({ gold: { value: new Color(gold) }, strength: { value: 1 } }),
    [],
  );

  useFrame(({ camera, size, clock }) => {
    const play = playRef.current;
    const tag = tagRef.current;
    const at = play ? walkerAt(shots, play.frame) : null;
    if (!play || !at || !marker.current) {
      if (tag) tag.style.opacity = "0";
      return;
    }
    const pixel = play.metersPerPixel;
    marker.current.position.set(at[0], 0, at[1]);
    marker.current.scale.setScalar(pixel);
    const time = calm ? 0 : clock.elapsedTime;
    const pulse = (time % pulseSeconds) / pulseSeconds;
    if (ring.current) {
      ring.current.scale.setScalar(8 + pulse * 30);
      (ring.current.material as MeshBasicMaterial).opacity = 0.9 * (1 - pulse);
    }
    if (light.current) light.current.distance = lightReach * pixel;
    if (beam.current) beam.current.uniforms.strength.value = 1.1 + Math.sin(time * 3) * 0.2;

    if (!tag) return;
    tagPoint.set(at[0], tagHeight * pixel, at[1]).project(camera);
    const isInView = tagPoint.z < 1 && Math.abs(tagPoint.x) < 1.2 && Math.abs(tagPoint.y) < 1.2;
    const x = ((tagPoint.x + 1) / 2) * size.width;
    const y = ((1 - tagPoint.y) / 2) * size.height;
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    tag.style.opacity = isInView ? "1" : "0";
  });

  return (
    <group ref={marker}>
      <mesh position={[0, orbHeight, 0]} renderOrder={7}>
        <sphereGeometry args={[5.5, 24, 16]} />
        <meshBasicMaterial color={[2.4, 2, 1.25]} toneMapped={false} />
      </mesh>
      <mesh position={[0, orbHeight, 0]} renderOrder={7}>
        <sphereGeometry args={[12, 24, 16]} />
        <meshBasicMaterial
          color={gold}
          transparent
          opacity={0.28}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, beamHeight / 2, 0]} renderOrder={7}>
        <cylinderGeometry args={[2.6, 4.2, beamHeight, 20, 1, true]} />
        <shaderMaterial
          ref={beam}
          vertexShader={beamVertexShader}
          fragmentShader={beamFragmentShader}
          uniforms={beamUniforms}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.5, 0]} renderOrder={7}>
        <ringGeometry args={[0.82, 1, 48]} />
        <meshBasicMaterial color={gold} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 16, 0]} color={gold} intensity={4} decay={0} />
    </group>
  );
}
