// The stadium as the night's lantern: a broad warm light over the field that brightens as
// the show starts (the living clock's show level), and a soft halo hanging over the bowl so
// the stadium glows from across the whole campus. Part of "the whole night, alive"
// (feature 17, night look). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Object3D, type SpriteMaterial } from "three";
import { makeGlowTexture } from "../effects/glow-texture";
import { cameraDistance } from "./camera-distance";

interface StadiumGlowProps {
  /** 0 before the show, 1 while the ceremony runs. */
  show: number;
  /** Half the stadium's length, from the data; the halo spans the bowl. */
  radius: number;
}

export function StadiumGlow({ show, radius }: StadiumGlowProps) {
  const halo = useMemo(() => makeGlowTexture(), []);
  const fieldCenter = useMemo(() => new Object3D(), []);
  const haloLight = useRef<SpriteMaterial>(null);
  useEffect(() => () => halo.dispose(), [halo]);
  // The halo is for the view from across the campus; close up it would only haze the bowl.
  useFrame(({ camera, controls }) => {
    const away = (cameraDistance(camera, controls) - radius * 4) / (radius * 6);
    if (haloLight.current) {
      haloLight.current.opacity = (0.14 + 0.12 * show) * Math.min(Math.max(away, 0), 1);
    }
  });
  return (
    <group>
      <primitive object={fieldCenter} />
      <spotLight
        position={[0, radius * 1.6, 0]}
        target={fieldCenter}
        intensity={1 + 1.2 * show}
        decay={0}
        angle={0.5}
        penumbra={0.8}
        color="#fff1dc"
      />
      <sprite position={[0, radius * 0.4, 0]} scale={[radius * 3, radius * 1.5, 1]}>
        <spriteMaterial
          ref={haloLight}
          map={halo}
          color="#ffd9a8"
          transparent
          opacity={0}
          blending={AdditiveBlending}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}
