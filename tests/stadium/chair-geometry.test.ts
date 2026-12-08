// The chair that thousands of graduate seats share: it stands on the ground, stays inside its
// seat spot so neighbors never touch, and its back leans away from the stage (-x).
// Feature 11. Owner: stream 5 (3D stadium and world).
import { describe, expect, it } from "vitest";
import { makeChairGeometry } from "@/three/stadium/chair-geometry";

function boundsOf(detailed: boolean) {
  const chair = makeChairGeometry(detailed);
  chair.computeBoundingBox();
  const box = chair.boundingBox!;
  chair.dispose();
  return box;
}

describe("the graduate chair", () => {
  it.each([true, false])(
    "stands on the ground and fits its seat spot (detailed: %s)",
    (detailed) => {
      const box = boundsOf(detailed);
      expect(box.min.y).toBeCloseTo(0, 5);
      expect(box.max.y).toBeLessThan(1);
      expect(box.max.z - box.min.z).toBeLessThan(0.5);
      expect(box.max.x - box.min.x).toBeLessThan(0.5);
    },
  );

  it("leans its back away from the stage", () => {
    const box = boundsOf(true);
    expect(box.max.x).toBeGreaterThan(-box.min.x);
  });
});
