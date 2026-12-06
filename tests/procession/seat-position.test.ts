// Seats sit where the seating layout says: along the block, row by row, turned with it.
// Feature 10. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { type SeatBlock, seatGroundPoint } from "@/three/procession/seat-position";

const block: SeatBlock = {
  id: "TEST-MB",
  collegeCode: "TEST",
  group: "men",
  degreeGroup: "bachelor",
  origin: [10, 20],
  rows: 3,
  seatsPerRow: 4,
  rowSpacing: 0.5,
  seatSpacing: 1.2,
  rotationDeg: 0,
};

describe("seat position", () => {
  it("starts at the block origin", () => {
    expect(seatGroundPoint(block, 1, 1)).toEqual([10, 20]);
  });

  it("runs seat numbers along x and rows along z", () => {
    const [x, z] = seatGroundPoint(block, 3, 4);
    expect(x).toBeCloseTo(13.6);
    expect(z).toBeCloseTo(21);
  });

  it("turns with the block", () => {
    const [x, z] = seatGroundPoint({ ...block, rotationDeg: 90 }, 1, 2);
    expect(x).toBeCloseTo(10);
    expect(z).toBeCloseTo(18.8);
  });
});
