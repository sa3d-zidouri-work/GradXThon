// The card's miniature, filling the box the card header gives it: it turns gently while on screen, stays still for reduced
// motion, and is left out on devices without WebGL or for a station without a model.
// Feature 40. Owner: stream 8 (chapters and card objects).
"use client";

import { useState } from "react";
import { useDeviceTier } from "@/three/world/device-tier";
import { usePrefersReducedMotion } from "./motion-preferences";
import { hasObjectModel } from "./object-models";
import { StationObject } from "./StationObject";
import { useOnScreen } from "./use-on-screen";

export function CardObjectView({ stationId }: { stationId: string }) {
  const tier = useDeviceTier();
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const isOnScreen = useOnScreen(box);
  const prefersReducedMotion = usePrefersReducedMotion();

  if (tier === "flat" || !hasObjectModel(stationId)) return null;
  return (
    <div ref={setBox} aria-hidden className="size-full">
      <StationObject
        stationId={stationId}
        variant="card"
        tier={tier}
        isAnimated={isOnScreen && !prefersReducedMotion}
      />
    </div>
  );
}
