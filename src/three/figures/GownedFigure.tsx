// One graduate in a gown and mortarboard, with the stole and tassel in the college color.
// Used for single figures: the graduate's own (highlighted, with a gold beacon), flag
// bearers, the presenter on stage. Large groups use GownedCrowd, which draws the same shape.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import type { Ref } from "react";
import type { Group } from "three";
import { figureLook } from "./figure-look";
import type { FigureVariant } from "./figure-pose";
import { getFigureParts, seatedDrop } from "./figure-shape";
import { YouMarker } from "./YouMarker";

interface GownedFigureProps {
  /** Lets a scene move the figure every frame without re-rendering it. */
  ref?: Ref<Group>;
  position?: [number, number, number];
  /** College color, worn on the stole, hood and tassel. */
  color?: string;
  /** The graduate's own figure: gold stole and a beacon overhead. */
  highlighted?: boolean;
  /** "female" draws a headscarf under the cap. */
  variant?: FigureVariant;
  /** Turn around the vertical axis, in radians; 0 faces +z. */
  heading?: number;
  seated?: boolean;
  /** Gown color, for figures that are not graduates (the presenter on stage). */
  gownColor?: string;
}

export function GownedFigure({
  ref,
  position = [0, 0, 0],
  color = figureLook.highlight,
  highlighted = false,
  variant = "male",
  heading = 0,
  seated = false,
  gownColor = figureLook.gown,
}: GownedFigureProps) {
  const parts = getFigureParts();
  const stoleColor = highlighted ? figureLook.highlight : color;
  return (
    <group ref={ref} position={position}>
      <group rotation={[0, heading, 0]} position={[0, seated ? -seatedDrop : 0, 0]}>
        <mesh geometry={parts.gown} castShadow>
          <meshStandardMaterial
            color={gownColor}
            roughness={0.85}
            emissive={highlighted ? figureLook.highlight : "#000000"}
            emissiveIntensity={highlighted ? 0.15 : 0}
          />
        </mesh>
        <mesh geometry={parts.head}>
          <meshStandardMaterial
            color={variant === "female" ? figureLook.headscarf : figureLook.skin}
            roughness={0.7}
          />
        </mesh>
        <mesh geometry={parts.stole}>
          <meshStandardMaterial
            color={stoleColor}
            emissive={stoleColor}
            emissiveIntensity={highlighted ? 0.9 : 0.15}
          />
        </mesh>
      </group>
      {highlighted && <YouMarker />}
    </group>
  );
}
