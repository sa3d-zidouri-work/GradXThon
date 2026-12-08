// Thousands of graduates drawn as instances, a few draw calls per variant (men and women
// dress differently, see figure-shape.ts), each with the satin in their college color and
// their own pose. Walkers really walk: shoes step with the distance walked, the cloth and
// sleeves swing on the graphics card (body-motion.ts), they stand up and sit down and glance
// at the stage in passing (crowd-motion.ts). A scene says where each figure is through
// poseFigure; animated crowds are posed every frame, still crowds (the seated class) once.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  type InstancedMesh,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { getJourneyData } from "@/data";
import { bodyMotionName, crowdBodyMotion } from "./body-motion";
import { createCrowdMotion, placeCrowd } from "./crowd-motion";
import { figureLook } from "./figure-look";
import { glowInInstanceColor, pieceShade } from "./figure-materials";
import type { FigurePose, FigureVariant } from "./figure-pose";
import { getFigurePieces } from "./figure-shape";

interface GownedCrowdProps {
  count: number;
  /** College color of each figure's satin. */
  stoleColors: string[];
  /** Each figure's variant: "male" (bisht and ghutra) or "female" (gown, hijab and cap). */
  variants: FigureVariant[];
  /** Writes the pose of figure `index` into `pose`. */
  poseFigure: (index: number, pose: FigurePose) => void;
  /** false for a crowd that never moves: posed once instead of every frame. */
  animated?: boolean;
  castShadow?: boolean;
}

/** Where walkers glance while passing: the stage. */
function stageCenter(): [number, number] {
  const [x, z] = getJourneyData().seating.stage.center;
  return [x, z];
}

/** The satin's shader: the body motion plus a glow in each figure's own college color. */
function satinShader(shader: WebGLProgramParametersWithUniforms) {
  crowdBodyMotion(shader);
  glowInInstanceColor(shader);
}

/** One variant's pieces, each a copy sharing one per-figure body motion attribute, so the
 * shared shapes stay untouched; the shoes are moved by their own matrices instead. */
function useMovingPieces(variant: FigureVariant, count: number) {
  const moving = useMemo(() => {
    const bodyMotion = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
    const pieces = getFigurePieces(variant).map((piece) => {
      if (piece.foot) return piece;
      const geometry = piece.geometry.clone();
      geometry.setAttribute(bodyMotionName, bodyMotion);
      return { ...piece, geometry };
    });
    return { bodyMotion, pieces, motion: createCrowdMotion(count) };
  }, [variant, count]);
  useEffect(
    () => () => {
      for (const piece of moving.pieces) if (!piece.foot) piece.geometry.dispose();
    },
    [moving],
  );
  return moving;
}

interface VariantCrowdProps extends Omit<GownedCrowdProps, "count" | "variants"> {
  variant: FigureVariant;
  indices: number[];
}

function VariantCrowd({
  variant,
  indices,
  stoleColors,
  poseFigure,
  animated,
  castShadow,
}: VariantCrowdProps) {
  const { bodyMotion, pieces, motion } = useMovingPieces(variant, indices.length);
  const meshes = useRef<(InstancedMesh | null)[]>([]);
  const satinSlot = pieces.findIndex((piece) => piece.material === "satin");
  const glanceAt = useMemo(() => stageCenter(), []);

  useLayoutEffect(() => {
    const satin = meshes.current[satinSlot];
    if (!satin) return;
    const color = new Color();
    indices.forEach((figure, slot) => satin.setColorAt(slot, color.set(stoleColors[figure] ?? figureLook.highlight)));
    if (satin.instanceColor) satin.instanceColor.needsUpdate = true;
  }, [indices, stoleColors, satinSlot]);

  const placeAll = () => {
    const drawn = meshes.current.filter((mesh): mesh is InstancedMesh => mesh !== null);
    if (drawn.length !== pieces.length) return;
    placeCrowd({ meshes: drawn, pieces, indices, motion, bodyMotion, poseFigure, glanceAt, now: performance.now() });
  };
  useLayoutEffect(placeAll);
  useFrame(() => {
    if (animated) placeAll();
  });

  return (
    <group>
      {pieces.map(({ material, geometry, foot }, slot) => (
        <instancedMesh
          key={slot}
          ref={(mesh) => {
            meshes.current[slot] = mesh;
          }}
          args={[geometry, undefined, indices.length]}
          frustumCulled={false}
          castShadow={castShadow && material === "gown"}
        >
          <meshStandardMaterial
            {...pieceShade(material, "#ffffff")}
            side={DoubleSide}
            onBeforeCompile={material === "satin" ? satinShader : foot ? undefined : crowdBodyMotion}
          />
        </instancedMesh>
      ))}
    </group>
  );
}

export function GownedCrowd({
  count,
  variants,
  animated = true,
  castShadow = false,
  ...rest
}: GownedCrowdProps) {
  const groups = useMemo(() => {
    const byVariant: Record<FigureVariant, number[]> = { male: [], female: [] };
    for (let index = 0; index < count; index++) byVariant[variants[index] ?? "male"].push(index);
    return Object.entries(byVariant) as [FigureVariant, number[]][];
  }, [count, variants]);

  return (
    <group>
      {groups.map(
        ([variant, indices]) =>
          indices.length > 0 && (
            <VariantCrowd
              key={variant}
              variant={variant}
              indices={indices}
              animated={animated}
              castShadow={castShadow}
              {...rest}
            />
          ),
      )}
    </group>
  );
}
