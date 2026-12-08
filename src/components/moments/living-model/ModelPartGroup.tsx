// One part of the stadium as a living model: it rises to its height when the model comes
// apart, with its name floating over it, and drops back and clicks into place when it comes
// together (living-model.ts). Still for reduced motion: the part jumps instead of gliding.
// Part of "the stadium as a living model". Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import type { Group, Sprite } from "three";
import { useT } from "@/i18n/use-t";
import { usePrefersReducedMotion } from "@/three/objects/motion-preferences";
import { apartness, type ModelPart } from "./living-model";
import { useLivingModel } from "./living-model-store";
import { nameTagTexture } from "./name-tag-texture";

/** The tag's height on screen, as a share of the view's height. */
const tagHeight = 0.045;

export function ModelPartGroup({ part, children }: { part: ModelPart; children: ReactNode }) {
  const group = useRef<Group>(null);
  const tag = useRef<Sprite>(null);
  const isCalm = usePrefersReducedMotion();
  const label = useT()(part.name);
  const name = useMemo(() => nameTagTexture(label), [label]);
  useEffect(() => () => name.texture.dispose(), [name]);

  useFrame(() => {
    const { isApart, changedAt } = useLivingModel.getState();
    const seconds = (performance.now() - changedAt) / 1000;
    const amount = isCalm ? Number(isApart) : apartness(part.order, seconds, isApart);
    if (group.current) group.current.position.y = part.lift * amount;
    if (!tag.current) return;
    tag.current.visible = isApart && amount > 0.3;
    tag.current.scale.set(tagHeight * name.aspect(), tagHeight, 1);
  });

  return (
    <group ref={group}>
      {children}
      <sprite ref={tag} position={part.nameAt} visible={false} renderOrder={10}>
        <spriteMaterial map={name.texture} sizeAttenuation={false} depthTest={false} transparent />
      </sprite>
    </group>
  );
}
