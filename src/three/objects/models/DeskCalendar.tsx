// Station 2 (gown appointment): a desk calendar that keeps flipping its pages, your day
// glowing gold. Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { ClayMaterial, GlowMaterial, GoldMaterial } from "../materials";
import { objectPalette } from "../palette";
import { loopProgress, type ModelProps } from "./model-props";

const dayCells = Array.from({ length: 12 }, (_, index) => index);
const yourDay = 6;
const flipSeconds = 3.5;
/** Share of each loop spent flipping; the rest of the time the page rests. */
const flipShare = 0.2;
const pageHeight = 1.06;
const pageTop = 1.18;

export function DeskCalendar({ accent }: ModelProps) {
  const flippingPageRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    const page = flippingPageRef.current;
    if (!page) return;
    const flip = Math.min(loopProgress(clock.elapsedTime, flipSeconds) / flipShare, 1);
    page.rotation.x = -flip * Math.PI * 0.85;
    page.scale.setScalar(flip < 0.7 ? 1 : Math.max(0, 1 - (flip - 0.7) / 0.3));
  });

  return (
    <group position={[0, 0, -0.1]} rotation={[-0.12, 0, 0]}>
      <mesh position={[0, 0.65, -0.06]}>
        <boxGeometry args={[1.25, 1.3, 0.06]} />
        <ClayMaterial color={objectPalette.ink} />
      </mesh>
      <group position={[0, pageTop - pageHeight / 2, 0]}>
        <CalendarPage accent={accent} />
      </group>
      <group ref={flippingPageRef} position={[0, pageTop, 0.045]}>
        <group position={[0, -pageHeight / 2, 0]}>
          <CalendarPage accent={accent} />
        </group>
      </group>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, pageTop + 0.04, 0.02]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.07, 0.018, 8, 24]} />
          <GoldMaterial />
        </mesh>
      ))}
    </group>
  );
}

function CalendarPage({ accent }: { accent: string }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.12, pageHeight, 0.04]} />
        <ClayMaterial color={objectPalette.paper} />
      </mesh>
      <mesh position={[0, 0.41, 0.025]}>
        <boxGeometry args={[1.12, 0.22, 0.01]} />
        <ClayMaterial color={accent} />
      </mesh>
      {dayCells.map((cell) => (
        <mesh
          key={cell}
          position={[-0.36 + (cell % 4) * 0.24, 0.13 - Math.floor(cell / 4) * 0.22, 0.025]}
        >
          <boxGeometry args={[0.16, 0.14, 0.01]} />
          {cell === yourDay ? (
            <GlowMaterial color={objectPalette.gold} />
          ) : (
            <ClayMaterial color={objectPalette.paperShade} />
          )}
        </mesh>
      ))}
    </group>
  );
}
