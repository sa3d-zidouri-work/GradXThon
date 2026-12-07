// The ceremony stage at the west end, assembled from the detailed stage parts (deck, LED wall
// with three screens and lit towers, bulb-lined truss: src/three/parts/stage). It faces +x,
// toward the graduates. Position and size come from data/seating-layout.json.
// Features 11 and 17. Owner: stream 5 (3D stadium and world); the parts: src/three/parts.
"use client";

import { useMemo } from "react";
import type { Texture } from "three";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { useT } from "@/i18n/use-t";
import { StageSet } from "@/three/parts/stage/StageSet";

interface StageProps {
  stage: SeatingLayoutFile["stage"];
  screenTexture: Texture;
  /** 0 by day, 1 during the ceremony: how strongly the stage glows. */
  showLevel: number;
  /** The class number, written on the stage towers. */
  batch: number | string;
}

export function Stage({ stage, screenTexture, showLevel, batch }: StageProps) {
  const [centerX, centerZ] = stage.center;
  const t = useT();
  const tower = t("three.stageTower");
  const titleLines = useMemo(() => [...tower.split(" "), String(batch)], [tower, batch]);
  return (
    <group position={[centerX, 0, centerZ]}>
      <StageSet
        depth={stage.depth}
        width={stage.width}
        screenTexture={screenTexture}
        showLevel={showLevel}
        titleLines={titleLines}
      />
    </group>
  );
}
