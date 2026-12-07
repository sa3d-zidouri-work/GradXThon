// How the living night looks: the navy ground and its grid, glowing roads, the warm lights of
// families, the gold of the graduate's own route, and how big the moving lights are drawn
// as the camera flies from the whole campus down to the stage. Visual tuning only: every
// place, count and time comes from /data and the simulation.
// Part of "the whole night, alive". Owner: stream 4 (moments, sharing and offline).
import { figureLook } from "@/three/figures/figure-look";

export const nightLook = {
  ground: "#060b1d",
  gridCell: "#0f1d3f",
  gridSection: "#1b3368",
  road: "#101a35",
  roadGlow: "#3f6fe0",
  building: "#141c38",
  buildingEdge: "#5d86ff",
  windows: "#ffcf8a",
  lotEmpty: "#0e1730",
  lotFull: "#ff9f43",
  lotEdge: "#3d5aa8",
  /** Families and guests: a cool light, apart from the warm street lamps and the cars. */
  guests: "#7fe3ff",
  /** The graduate's own route, figure and places (the app's gold). */
  gold: figureLook.highlight,
  gateBeam: "#9cc4ff",
  carColors: ["#d9dde6", "#2a2f3a", "#8b929e", "#f4f4f0", "#5b1e26", "#1f3a63", "#b8a38a"],
  /** Skies through the night: low sun at the start, deep navy once it is dark. */
  dusk: { zenith: "#1c2453", horizon: "#e07a4f", glow: "#ffb070" },
  night: { zenith: "#02050f", horizon: "#16224a", glow: "#2a3c80" },
  /** Haze over the far campus. */
  fogDensity: 0.00026,
};

/** A moving light's size in meters for a camera this far away: readable at any height. */
export function dotSize(cameraDistance: number): number {
  return Math.min(Math.max(cameraDistance * 0.016, 1.8), 28);
}
