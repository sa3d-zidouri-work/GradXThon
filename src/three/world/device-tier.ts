// Picks how much 3D this device can take: full, lite or flat (no WebGL).
// Requirement: works on every device, with a lighter fallback on weak phones.
// Owner: stream 5 (3D stadium and world).
import { useSyncExternalStore } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";

let detectedTier: DeviceTier | null = null;

function detectDeviceTier(): DeviceTier {
  if (detectedTier) return detectedTier;
  const canvas = document.createElement("canvas");
  const hasWebGL = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  const memoryGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  detectedTier = !hasWebGL ? "flat" : memoryGb < 4 || cores <= 4 ? "lite" : "full";
  return detectedTier;
}

const neverChanges = () => () => {};

/** The tier to render with; "flat" while rendering on the server. */
export function useDeviceTier(): DeviceTier {
  const tierOverride = useJourneyStore((state) => state.tierOverride);
  const detected = useSyncExternalStore(neverChanges, detectDeviceTier, () => "flat" as const);
  return tierOverride ?? detected;
}
