// Thousands of gowned figures drawn in three draw calls (gown, head, stole), each with its
// own college color and its own pose. A scene says where each figure is through poseFigure;
// animated crowds are posed every frame, still crowds (the stands) once.
// The gowned figure used everywhere; feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { Color, type InstancedMesh, Object3D } from "three";
import { figureLook, stepMotion } from "./figure-look";
import { createFigurePose, type FigurePose, type FigureVariant } from "./figure-pose";
import { getFigureParts, seatedDrop } from "./figure-shape";

interface GownedCrowdProps {
  count: number;
  /** College color of each figure's stole. */
  stoleColors: string[];
  /** Each figure's variant; "female" draws a headscarf. */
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

function placeFigures(
  meshes: InstancedMesh[],
  count: number,
  poseFigure: GownedCrowdProps["poseFigure"],
): void {
  for (let index = 0; index < count; index++) {
    scratchPose.visible = true;
    poseFigure(index, scratchPose);
    const { lift, rock } = stepMotion(scratchPose.walked, scratchPose.seated);
    const drop = scratchPose.seated ? seatedDrop : 0;
    scratchBody.position.set(scratchPose.x, scratchPose.y + lift - drop, scratchPose.z);
    scratchBody.rotation.set(0, scratchPose.heading, rock);
    scratchBody.scale.setScalar(scratchPose.visible ? 1 : 0);
    scratchBody.updateMatrix();
    for (const mesh of meshes) mesh.setMatrixAt(index, scratchBody.matrix);
  }
  for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
}

export function GownedCrowd({
  count,
  stoleColors,
  variants,
  poseFigure,
  animated = true,
  castShadow = false,
}: GownedCrowdProps) {
  const parts = getFigureParts();
  const gown = useRef<InstancedMesh>(null);
  const head = useRef<InstancedMesh>(null);
  const stole = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!head.current || !stole.current) return;
    const color = new Color();
    for (let index = 0; index < count; index++) {
      const isFemale = variants[index] === "female";
      head.current.setColorAt(index, color.set(isFemale ? figureLook.headscarf : figureLook.skin));
      stole.current.setColorAt(index, color.set(stoleColors[index] ?? figureLook.highlight));
    }
    if (head.current.instanceColor) head.current.instanceColor.needsUpdate = true;
    if (stole.current.instanceColor) stole.current.instanceColor.needsUpdate = true;
  }, [count, stoleColors, variants]);

  const placeEveryFigure = () => {
    if (gown.current && head.current && stole.current) {
      placeFigures([gown.current, head.current, stole.current], count, poseFigure);
    }
  };

  useLayoutEffect(placeEveryFigure);
  useFrame(() => {
    if (animated) placeEveryFigure();
  });

  return (
    <group>
      <instancedMesh
        ref={gown}
        args={[parts.gown, undefined, count]}
        frustumCulled={false}
        castShadow={castShadow}
      >
        <meshStandardMaterial color={figureLook.gown} roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={head} args={[parts.head, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={stole} args={[parts.stole, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  );
}
