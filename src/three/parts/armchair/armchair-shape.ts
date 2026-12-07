// The VIP armchair drawn on the organizers' CAD seating plan as a 0.79 m x 0.67 m block in front
// of the stage: base, cushion, two arms and a tall back, welded into one geometry so all 75 draw
// in one instanced call. It faces -x, toward the stage, like the graduates' chairs.
// Feature 11. Owner: stream 5 (3D stadium and world).
import { box, buildOnce, weld } from "../part-kit";

/** Footprint on the plan, meters: depth along x, width along z. */
export const armchairSize = { depth: 0.79, width: 0.67, seatHeight: 0.42, backHeight: 1.0 };

export const armchairShape = buildOnce(() => {
  const { depth, width, seatHeight, backHeight } = armchairSize;
  const backThickness = 0.14;
  const armWidth = 0.09;
  return weld([
    box([depth - 0.04, seatHeight - 0.16, width - 0.04], [0, (seatHeight - 0.16) / 2, 0]),
    box([depth - backThickness - 0.06, 0.16, width - 2 * armWidth], [-0.05, seatHeight - 0.08, 0]),
    box(
      [backThickness, backHeight - 0.1, width],
      [depth / 2 - backThickness / 2, (backHeight + 0.1) / 2, 0],
    ),
    box([depth - 0.06, 0.26, armWidth], [0, seatHeight + 0.05, -(width - armWidth) / 2]),
    box([depth - 0.06, 0.26, armWidth], [0, seatHeight + 0.05, (width - armWidth) / 2]),
  ]);
});
