// Picks how much 3D this device can take: full, lite or flat (no WebGL). It reads the
// graphics chip, memory, cores and data saver once, steps down from full to lite if the
// frame rate drops while a scene runs, and always obeys a tier the person picked by hand.
// Requirement: works on every device, with a lighter fallback on weak phones. Feature 28.
// Owner: stream 5 (3D stadium and world).
import { useSyncExternalStore } from "react";
import type { DeviceTier } from "@/contracts/scene";
import { useJourneyStore } from "@/state/journey-store";

interface DeviceSignals {
  hasWebGL: boolean;
  /** The graphics chip is emulated in software (no real GPU). */
  softwareRenderer: boolean;
  memoryGb: number;
  cores: number;
  touchFirst: boolean;
  saveData: boolean;
}

/** The tier a device starts on, from what it tells us about itself. */
export function tierFromSignals(signals: DeviceSignals): DeviceTier {
  if (!signals.hasWebGL) return "flat";
  if (signals.softwareRenderer || signals.saveData) return "lite";
  if (signals.memoryGb < 4 || signals.cores <= 2) return "lite";
  if (signals.touchFirst && (signals.memoryGb < 6 || signals.cores < 6)) return "lite";
  return "full";
}

function readSignals(): DeviceSignals {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  const debugInfo = gl?.getExtension("WEBGL_debug_renderer_info");
  const renderer = debugInfo ? String(gl?.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : "";
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    hasWebGL: Boolean(gl),
    softwareRenderer: /swiftshader|llvmpipe|software/i.test(renderer),
    memoryGb: device.deviceMemory ?? 8,
    cores: navigator.hardwareConcurrency ?? 8,
    touchFirst: matchMedia("(pointer: coarse)").matches,
    saveData: device.connection?.saveData ?? false,
  };
}

let detectedTier: DeviceTier | null = null;
let steppedDown = false;
const listeners = new Set<() => void>();

function currentTier(): DeviceTier {
  detectedTier ??= tierFromSignals(readSignals());
  return steppedDown && detectedTier === "full" ? "lite" : detectedTier;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Called by a scene when the frame rate stays low: full becomes lite until reload. */
export function stepDownTier() {
  if (steppedDown) return;
  steppedDown = true;
  listeners.forEach((listener) => listener());
}

/** The tier to render with; "flat" while rendering on the server. */
export function useDeviceTier(): DeviceTier {
  const tierOverride = useJourneyStore((state) => state.tierOverride);
  const detected = useSyncExternalStore(subscribe, currentTier, () => "flat" as const);
  return tierOverride ?? detected;
}
