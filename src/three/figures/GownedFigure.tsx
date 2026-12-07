// One graduate as KFUPM graduates dress (figure-shape.ts), with the satin in the college
// color. Used for single figures: the graduate's own (with a gold beacon overhead), flag
// bearers. Its shoes step with however far the figure actually moves, so they never slide.
// Large groups use GownedCrowd, which draws the same shape.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { type Ref, useRef } from "react";
import { DoubleSide, type Group, type Mesh, Vector3 } from "three";
import { figureLook, footStep, stepMotion } from "./figure-look";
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
  /** The graduate's own figure: a gold beacon overhead and a faint gold glow. */
  highlighted?: boolean;
  /** "male": bisht, thobe and ghutra; "female": gown, hijab and cap. */
  variant?: FigureVariant;
  /** Turn around the vertical axis, in radians; 0 faces +z. */
  heading?: number;
  seated?: boolean;
}

/** A move longer than this in one frame is a jump in time, not a walk. */
const longestStride = 2;

/** Counts the meters a figure really walks and steps its shoes to match. */
function useSteppingFeet(seated: boolean) {
  const body = useRef<Group>(null);
  const feet = useRef<Partial<Record<1 | -1, Mesh | null>>>({});
  const walked = useRef(0);
  const last = useRef<Vector3 | null>(null);
  const here = useRef(new Vector3());

  useFrame(() => {
    if (!body.current) return;
    const now = body.current.getWorldPosition(here.current);
    const moved = last.current ? Math.hypot(now.x - last.current.x, now.z - last.current.z) : 0;
    if (moved < longestStride) walked.current += moved;
    if (last.current) last.current.copy(now);
    else last.current = now.clone();
    const stance = seated ? "seated" : moved > 0.0005 ? "walking" : "standing";
    const bodyLift = stepMotion(walked.current, seated).lift;
    for (const side of [1, -1] as const) {
      const step = footStep(walked.current, side, stance);
      feet.current[side]?.position.set(0, step.lift - bodyLift + (seated ? seatedDrop : 0), step.forward);
    }
  });
  return { body, feet };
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
  const { body, feet } = useSteppingFeet(seated);
  return (
    <group ref={ref} position={position}>
      <group ref={body} rotation={[0, heading, 0]} position={[0, seated ? -seatedDrop : 0, 0]}>
        {getFigurePieces(variant).map(({ material, geometry, foot }, slot) => {
          const shade = pieceShade(material, color);
          const glow = highlighted && material === "gown";
          return (
            <mesh
              key={slot}
              ref={(mesh) => {
                if (foot) feet.current[foot] = mesh;
              }}
              geometry={geometry}
              castShadow={material === "gown"}
            >
              <meshStandardMaterial
                {...shade}
                side={DoubleSide}
                emissive={glow ? figureLook.highlight : shade.emissive}
                emissiveIntensity={glow ? 0.12 : shade.emissiveIntensity}
              />
            </mesh>
          );
        })}
      </group>
      {highlighted && <YouMarker />}
    </group>
  );
}
