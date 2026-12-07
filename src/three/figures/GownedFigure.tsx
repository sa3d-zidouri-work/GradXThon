// One graduate as KFUPM graduates dress (figure-shape.ts), with the satin in the college
// color. Used for single figures: the graduate's own (highlighted, with a gold beacon), flag
// bearers. Large groups use GownedCrowd, which draws the same shape.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import type { Ref } from "react";
import { DoubleSide, type Group } from "three";
import { figureLook } from "./figure-look";
import { pieceShade } from "./figure-materials";
import type { FigureVariant } from "./figure-pose";
import { getFigurePieces, seatedDrop } from "./figure-shape";
import { YouMarker } from "./YouMarker";

interface GownedFigureProps {
  /** Lets a scene move the figure every frame without re-rendering it. */
  ref?: Ref<Group>;
  position?: [number, number, number];
  /** College color, worn on the satin. */
  color?: string;
  /** The graduate's own figure: gold satin and a beacon overhead. */
  highlighted?: boolean;
  /** "male": bisht, thobe and ghutra; "female": gown, hijab and cap. */
  variant?: FigureVariant;
  /** Turn around the vertical axis, in radians; 0 faces +z. */
  heading?: number;
  seated?: boolean;
}

export function GownedFigure({
  ref,
  position = [0, 0, 0],
  color = figureLook.highlight,
  highlighted = false,
  variant = "male",
  heading = 0,
  seated = false,
}: GownedFigureProps) {
  const satin = highlighted ? figureLook.highlight : color;
  const glows = (material: string) =>
    material === "satin"
      ? highlighted
        ? 0.9
        : 0.15
      : highlighted && material === "gown"
        ? 0.15
        : 0;
  return (
    <group ref={ref} position={position}>
      <group rotation={[0, heading, 0]} position={[0, seated ? -seatedDrop : 0, 0]}>
        {getFigurePieces(variant).map(({ material, geometry }) => {
          const shade = pieceShade(material, satin);
          return (
            <mesh key={material} geometry={geometry} castShadow={material === "gown"}>
              <meshStandardMaterial
                {...shade}
                side={DoubleSide}
                emissive={material === "satin" ? satin : figureLook.highlight}
                emissiveIntensity={glows(material)}
              />
            </mesh>
          );
        })}
      </group>
      {highlighted && <YouMarker />}
    </group>
  );
}
