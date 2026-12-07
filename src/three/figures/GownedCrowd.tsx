// Thousands of graduates drawn as instances, a few draw calls per variant (men and women
// dress differently, see figure-shape.ts), each with the satin in their college color and
// their own pose. Walking figures step: the body rises and sways a little and the shoes
// move with the distance walked (figure-look.ts). A scene says where each figure is through
// poseFigure; animated crowds are posed every frame, still crowds (the seated class) once.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, type InstancedMesh, Matrix4, Object3D } from "three";
import { figureLook, footStep, stepMotion } from "./figure-look";
import { glowInInstanceColor, pieceShade } from "./figure-materials";
import { createFigurePose, type FigurePose, type FigureVariant } from "./figure-pose";
import { type FigurePiece, getFigurePieces, seatedDrop } from "./figure-shape";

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

// Reused for every figure on every frame, so posing thousands of figures makes no garbage.
const scratchPose = createFigurePose();
const scratchBody = new Object3D();
const scratchFoot = new Matrix4();

/** Poses the figures listed in `indices` into one variant's meshes; `lastWalked` holds how
 * far each had walked the previous time, to tell walking figures from standing ones. */
function placeFigures(
  meshes: InstancedMesh[],
  pieces: FigurePiece[],
  indices: number[],
  lastWalked: Float32Array,
  poseFigure: GownedCrowdProps["poseFigure"],
) {
  indices.forEach((figure, slot) => {
    scratchPose.visible = true;
    poseFigure(figure, scratchPose);
    const { walked, seated } = scratchPose;
    const stance = seated ? "seated" : walked !== lastWalked[slot] ? "walking" : "standing";
    lastWalked[slot] = walked;
    const { lift, rock } = stepMotion(walked, seated);
    const drop = seated ? seatedDrop : 0;
    scratchBody.position.set(scratchPose.x, scratchPose.y + lift - drop, scratchPose.z);
    scratchBody.rotation.set(0, scratchPose.heading, rock);
    scratchBody.scale.setScalar(scratchPose.visible ? 1 : 0);
    scratchBody.updateMatrix();
    pieces.forEach(({ foot }, index) => {
      if (!foot) return meshes[index].setMatrixAt(slot, scratchBody.matrix);
      const step = footStep(walked, foot, stance);
      scratchFoot.makeTranslation(0, step.lift - lift + drop, step.forward);
      meshes[index].setMatrixAt(slot, scratchFoot.premultiply(scratchBody.matrix));
    });
  });
  for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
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
  const pieces = getFigurePieces(variant);
  const meshes = useRef<(InstancedMesh | null)[]>([]);
  const satinSlot = pieces.findIndex((piece) => piece.material === "satin");
  const lastWalked = useMemo(() => new Float32Array(indices.length), [indices]);

  useLayoutEffect(() => {
    const satin = meshes.current[satinSlot];
    if (!satin) return;
    const color = new Color();
    indices.forEach((figure, slot) => satin.setColorAt(slot, color.set(stoleColors[figure] ?? figureLook.highlight)));
    if (satin.instanceColor) satin.instanceColor.needsUpdate = true;
  }, [indices, stoleColors, satinSlot]);

  const placeAll = () => {
    const drawn = meshes.current.filter((mesh): mesh is InstancedMesh => mesh !== null);
    if (drawn.length === pieces.length) placeFigures(drawn, pieces, indices, lastWalked, poseFigure);
  };
  useLayoutEffect(placeAll);
  useFrame(() => {
    if (animated) placeAll();
  });

  return (
    <group>
      {pieces.map(({ material, geometry }, slot) => (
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
            onBeforeCompile={material === "satin" ? glowInInstanceColor : undefined}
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
