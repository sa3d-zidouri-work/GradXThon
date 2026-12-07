// How high the stadium bowl's surface stands at a place on the campus: nothing on the field
// and track, one step per row up the stands, level along the top walkway, then down the
// grass bank to the campus. Walk mode keeps its eye above it, so the camera climbs over the
// bowl instead of walking through the bank and the stands. Feature 18.
// Owner: stream 7 (campus, buses and exit).
import type { GroundPoint } from "@/contracts/data-files";
import {
  halfStraight,
  stands,
  standsBackRadius,
  standsTopHeight,
} from "@/three/stadium/stadium-shape";

/** Meters from the oval's center line: both curve centers and the straight between them. */
function distanceFromOvalCenter([x, z]: GroundPoint): number {
  return Math.hypot(Math.max(Math.abs(x) - halfStraight, 0), z);
}

export function stadiumGroundHeight(point: GroundPoint): number {
  const out = distanceFromOvalCenter(point) - stands.frontRadius;
  if (out <= 0) return 0;
  const rowsDepth = stands.rows * stands.rowDepth;
  if (out < rowsDepth) {
    return stands.frontWallHeight + Math.floor(out / stands.rowDepth) * stands.rowRise;
  }
  const intoBank = distanceFromOvalCenter(point) - standsBackRadius;
  if (intoBank <= 0) return standsTopHeight;
  return Math.max(standsTopHeight * (1 - intoBank / stands.embankmentDepth), 0);
}
