// "Sit anywhere, see anyone": tapping a chair seats you there and names whose college area it
// is, your own chair says so, and a tap in the stands seats you with the families, always
// facing the stage. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { chairSpot, standSpot } from "@/components/moments/seat-look/seat-spots";
import { getJourneyData } from "@/data";
import { seatPosition, type SeatSpot } from "@/three/stadium/seat-layout";

const data = getJourneyData();
const chairIn = (blockIndex: number, row: number, number: number): SeatSpot => {
  const block = data.seating.blocks[blockIndex];
  const [x, z] = seatPosition(block, row, number);
  return { blockId: block.id, collegeCode: block.collegeCode, row, number, x, z };
};

describe("seat spots", () => {
  it("names your own chair as yours", () => {
    const yours = chairIn(0, 2, 1);
    const spot = chairSpot(data, { ...yours }, yours, true);
    expect(spot.isYours).toBe(true);
    expect(spot.caption).toContain("مقعدك");
  });

  it("names the college area of another graduate's chair, with its row and number", () => {
    const yours = chairIn(0, 2, 1);
    const other = chairIn(data.seating.blocks.length - 1, 3, 4);
    const college = data.colleges.find((each) => each.code === other.collegeCode);
    const spot = chairSpot(data, other, yours, true);
    expect(spot.isYours).toBe(false);
    expect(spot.caption).toContain(college?.name ?? "missing college");
    expect(spot.caption).toContain("صف 3");
    expect(spot.shot.position[0]).toBeCloseTo(other.x);
  });

  it("seats you in the stands above the tapped point, facing the stage", () => {
    const spot = standSpot(data, [10, 4, 60]);
    expect(spot.isYours).toBe(false);
    expect(spot.shot.position[1]).toBeGreaterThan(4);
    const stageX = data.seating.stage.center[0];
    expect(Math.abs(spot.shot.target[0] - stageX)).toBeLessThan(Math.abs(10 - stageX));
  });
});
