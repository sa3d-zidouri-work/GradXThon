// Where the KFUPM water tower stands in the stadium frame, and how big. Architecture, like
// stadium-shape.ts, not ceremony data. ESTIMATE: placed on the campus ridge west of the
// stadium (behind the stage, as in the Class 55 photo) from general maps, not surveyed. The
// miniature campus is flat, so it stands on the ground. Detailed 3D landmark parts (feature 16).
// Owner: landmark parts (src/three/parts).
import type { Triple } from "../part-kit";

export const waterTowerSite = {
  estimate: true,
  /** Ground point in meters (stadium frame). */
  position: [-540, 0, -310] as Triple,
  /** Turn about the vertical axis, radians. */
  turn: 0,
};
