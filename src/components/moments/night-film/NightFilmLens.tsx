// Keeps the 3D night film's lens in step with how high the camera flies: the near clipping
// plane moves out with the distance, so the ground, the roads, the bus lines and the route
// never flicker into each other from high above, and the night haze starts a little past what
// the camera looks at, so the wide shots stay clear and the far campus fades into the night.
// Part of "your night in a minute" in 3D. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { Fog, PerspectiveCamera } from "three";
import type { StagePlay } from "./night-film-3d";

/** The near plane sits this share of the way to the ground point in view. */
const nearShare = 1 / 40;
const hazeStartShare = 0.8;
const hazeEndShare = 2.8;

export function NightFilmLens({ playRef }: { playRef: RefObject<StagePlay | null> }) {
  const worldHaze = useRef<{ near: number; far: number } | null>(null);

  useFrame(({ camera, scene }) => {
    const play = playRef.current;
    if (!play) return;
    const near = Math.max(0.1, play.distance * nearShare);
    if (camera instanceof PerspectiveCamera && Math.abs(camera.near - near) > 0.01) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    if (!(scene.fog instanceof Fog)) return;
    worldHaze.current ??= { near: scene.fog.near, far: scene.fog.far };
    scene.fog.near = Math.max(worldHaze.current.near, play.distance * hazeStartShare);
    scene.fog.far = Math.max(worldHaze.current.far, play.distance * hazeEndShare);
  });

  return null;
}
