// Turns the scene's sky lights (moon and glow) almost off for the dark first second of the
// opening and back up with each floodlight mast, so the stadium really lights up. Only the
// sky lights change; floodlights and the follow spot keep their own brightness, and every
// light is put back as it was when the opening closes. Feature 34. Owner: stream 8.
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { DirectionalLight, HemisphereLight, type Light } from "three";
import { skyLightAt } from "./opening-script";

interface DimmedLight {
  light: Light;
  fullIntensity: number;
}

export function DarkStart({ secondsNow }: { secondsNow: () => number }) {
  const dimmed = useRef<DimmedLight[] | null>(null);

  useFrame(({ scene }) => {
    if (!dimmed.current) {
      const found: DimmedLight[] = [];
      scene.traverse((object) => {
        if (object instanceof HemisphereLight || object instanceof DirectionalLight) {
          found.push({ light: object, fullIntensity: object.intensity });
        }
      });
      dimmed.current = found;
    }
    const share = skyLightAt(secondsNow());
    dimmed.current.forEach(({ light, fullIntensity }) => {
      light.intensity = fullIntensity * share;
    });
  });

  useEffect(
    () => () =>
      dimmed.current?.forEach(({ light, fullIntensity }) => {
        light.intensity = fullIntensity;
      }),
    [],
  );

  return null;
}
