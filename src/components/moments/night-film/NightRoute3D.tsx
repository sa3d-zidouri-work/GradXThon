// The graduate's route in the 3D night film: one glowing gold strip per shot, lit as far as
// they have walked or ridden so far and kept at one width on screen at any height, with a
// gold ring left on the ground at each place they have passed. The film's frame loop moves it
// through the play ref, without React; with reduced motion the sparks and dashes hold still.
// Part of "your night in a minute" in 3D.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  ShaderMaterial,
  type Group,
} from "three";
import { walkedShare } from "./night-film-draw";
import { litMeters, type StagePlay } from "./night-film-3d";
import { routeFragmentShader, routeVertexShader } from "./night-glow-shaders";
import { routeStrip } from "./night-route-strip";
import type { NightShot } from "./night-script";

const gold = "#f5c542";
/** The strip's width on screen; its sharp core is about a third of it. */
const stripPixels = 20;
/** How high the strip floats, so roads and bus lines never cover it. */
const liftPixels = 2.5;
/** The ring left at each place passed. */
const ringPixels = 13;

interface RouteProps {
  shots: NightShot[];
  playRef: RefObject<StagePlay | null>;
  calm: boolean;
}

function routePart(shot: NightShot) {
  const strip = routeStrip(shot.path);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(strip.centers, 3));
  geometry.setAttribute("side", new Float32BufferAttribute(strip.sides, 2));
  geometry.setAttribute("along", new Float32BufferAttribute(strip.along, 1));
  geometry.setAttribute("across", new Float32BufferAttribute(strip.across, 1));
  geometry.setIndex(strip.indices);
  const material = new ShaderMaterial({
    vertexShader: routeVertexShader,
    fragmentShader: routeFragmentShader,
    uniforms: {
      gold: { value: new Color(gold) },
      lit: { value: 0 },
      width: { value: 1 },
      lift: { value: 0.5 },
      time: { value: 0 },
      dashed: { value: shot.rides ? 1 : 0 },
    },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  return { geometry, material, end: shot.path[shot.path.length - 1] };
}

export function NightRoute3D({ shots, playRef, calm }: RouteProps) {
  const parts = useMemo(() => shots.map(routePart), [shots]);
  const strips = useRef<Group>(null);
  const rings = useRef<Group>(null);

  useEffect(
    () => () =>
      parts.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      }),
    [parts],
  );

  useFrame(({ clock }) => {
    const play = playRef.current;
    if (!play) return;
    const lit = litMeters(shots, play.frame);
    const pixel = play.metersPerPixel;
    parts.forEach(({ material }, index) => {
      const { uniforms } = material;
      uniforms.lit.value = lit[index];
      uniforms.width.value = pixel * stripPixels;
      uniforms.lift.value = Math.max(0.4, pixel * liftPixels);
      uniforms.time.value = calm ? 0 : clock.elapsedTime;
      const strip = strips.current?.children[index];
      if (strip) strip.visible = lit[index] > 0;
    });
    rings.current?.children.forEach((ring, index) => {
      ring.visible = walkedShare(index, play.frame) >= 1;
      ring.scale.setScalar(pixel * ringPixels);
      ring.position.y = Math.max(0.4, pixel * liftPixels);
    });
  });

  return (
    <group>
      <group ref={strips}>
        {parts.map(({ geometry, material }, index) => (
          <mesh
            key={index}
            geometry={geometry}
            material={material}
            frustumCulled={false}
            renderOrder={5}
          />
        ))}
      </group>
      <group ref={rings}>
        {parts.map(({ end }, index) => (
          <group key={index} position={[end[0], 0, end[1]]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh renderOrder={6}>
              <ringGeometry args={[0.72, 1, 48]} />
              <meshBasicMaterial color={gold} transparent depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh renderOrder={6}>
              <circleGeometry args={[0.36, 32]} />
              <meshBasicMaterial color="#fff1c4" depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
