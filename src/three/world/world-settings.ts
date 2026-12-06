// What every model inside a WorldCanvas needs to know about the moment it shows: the device
// tier, and how dark it is, whether the show is on and how full the stadium is. WorldCanvas
// provides it, so the stadium, procession and campus all light up together.
// Features 17, 28 and 44. Owner: stream 5 (3D stadium and world).
"use client";

import { createContext, useContext } from "react";
import type { DeviceTier } from "@/contracts/scene";

/** Each level runs from 0 to 1. */
export interface WorldLighting {
  /** 0 in full daylight, 1 at night: lamps, windows and floodlights glow by this much. */
  night: number;
  /** 1 while the ceremony runs: stage screens, pylons and light beams. */
  show: number;
  /** How full the stands are. */
  crowd: number;
}

export interface WorldSettings {
  tier: DeviceTier;
  lighting: WorldLighting;
}

/** The look of the ceremony itself: a full stadium at night with the show on. */
export const ceremonyNight: WorldLighting = { night: 1, show: 1, crowd: 1 };

const WorldSettingsContext = createContext<WorldSettings>({
  tier: "lite",
  lighting: ceremonyNight,
});

export const WorldSettingsProvider = WorldSettingsContext.Provider;

export function useWorldSettings(): WorldSettings {
  return useContext(WorldSettingsContext);
}
