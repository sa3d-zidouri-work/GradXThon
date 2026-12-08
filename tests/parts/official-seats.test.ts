// Unit tests for the VIP and faculty chairs read from the organizers' CAD seating plan: the
// counts match the plan, every chair stands between the stage and the graduates, and no two
// chairs overlap. Feature 11. Owner: stream 5 (3D stadium and world).
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { armchairShape, armchairSize } from "@/three/parts/armchair/armchair-shape";
import { officialSeatGroups } from "@/three/stadium/official-seats";
import { allSeats } from "@/three/stadium/seat-layout";

const group = (id: "vip" | "faculty") => {
  const found = officialSeatGroups.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no ${id} group`);
  return found;
};

describe("official seats from the CAD seating plan", () => {
  it("has the 75 VIP armchairs the plan labels", () => {
    expect(group("vip").chairs).toHaveLength(group("vip").labeledCount);
  });

  it("keeps at least the 300 faculty seats the plan labels", () => {
    expect(group("faculty").chairs.length).toBeGreaterThanOrEqual(group("faculty").labeledCount);
  });

  it("puts every chair between the stage front and the graduates", () => {
    const { stage, blocks } = getJourneyData().seating;
    const stageFront = stage.center[0] + stage.depth / 2;
    const firstGraduate = Math.min(...allSeats(blocks).map((seat) => seat.x));
    for (const { chairs } of officialSeatGroups) {
      for (const [x] of chairs) {
        expect(x).toBeGreaterThan(stageFront);
        expect(x).toBeLessThan(firstGraduate);
      }
    }
  });

  it("never stacks two chairs on one spot", () => {
    const all = officialSeatGroups.flatMap((seatGroup) => seatGroup.chairs);
    for (let a = 0; a < all.length; a += 1) {
      for (let b = a + 1; b < all.length; b += 1) {
        expect(Math.hypot(all[a][0] - all[b][0], all[a][1] - all[b][1])).toBeGreaterThan(0.3);
      }
    }
  });

  it("builds the VIP armchair to its plan footprint", () => {
    const geometry = armchairShape();
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!;
    expect(size.max.x - size.min.x).toBeCloseTo(armchairSize.depth, 1);
    expect(size.max.z - size.min.z).toBeCloseTo(armchairSize.width, 1);
    expect(size.min.y).toBeCloseTo(0, 2);
  });
});
