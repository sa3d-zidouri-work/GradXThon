// A station's miniature on its night stage, in the graduate's college color. Loaded only in
// the browser and only when needed, so the 3D code never slows the first paint.
// Features 33 (stand-in for a missing chapter clip) and 40. Owner: stream 8.
"use client";

import type { DeviceTier } from "@/contracts/scene";
import { renderObjectModel } from "./object-models";
import { ObjectStage, type StageVariant } from "./ObjectStage";
import { useAccentColor } from "./use-accent-color";

export interface StationObjectProps {
  stationId: string;
  variant: StageVariant;
  tier: Exclude<DeviceTier, "flat">;
  isAnimated: boolean;
  heroSeconds?: number;
}

export function StationObject({ stationId, ...stage }: StationObjectProps) {
  const model = renderObjectModel(stationId, useAccentColor());
  if (!model) return null;
  return <ObjectStage {...stage}>{model}</ObjectStage>;
}
