// Every graduate chair lands where the seating layout says: on the field, in its own block,
// and found again from a graduate's record or profile. Features 11 and 12. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";
import {
  allSeats,
  blockForProfile,
  seatForProfile,
  seatPosition,
  type SeatBlock,
  zoneOf,
} from "@/three/stadium/seat-layout";

const data = getJourneyData();
const { blocks, field } = data.seating;

const sampleBlock: SeatBlock = {
  id: "TEST",
  collegeCode: "CCM",
  group: "men",
  degreeGroup: "bachelor",
  origin: [10, 5],
  rows: 3,
  seatsPerRow: 4,
  rowSpacing: 1,
  seatSpacing: 0.5,
  rotationDeg: 0,
};

describe("seat positions", () => {
  it("put seat numbers along +x and rows along +z from the origin", () => {
    expect(seatPosition(sampleBlock, 1, 1)).toEqual([10, 5]);
    expect(seatPosition(sampleBlock, 1, 3)).toEqual([11, 5]);
    expect(seatPosition(sampleBlock, 3, 1)).toEqual([10, 7]);
  });

  it("turn the block counter-clockwise seen from above", () => {
    const turned = { ...sampleBlock, rotationDeg: 90 };
    const [x, z] = seatPosition(turned, 1, 3);
    expect(x).toBeCloseTo(10, 9);
    expect(z).toBeCloseTo(4, 9);
  });

  it("give every block all its chairs, each in a different spot, on the field", () => {
    const seats = allSeats(blocks);
    const total = blocks.reduce((sum, block) => sum + block.rows * block.seatsPerRow, 0);
    expect(seats).toHaveLength(total);
    const spots = new Set(seats.map((seat) => `${seat.x.toFixed(2)},${seat.z.toFixed(2)}`));
    expect(spots.size).toBe(total);
    for (const seat of seats) {
      expect(Math.abs(seat.x)).toBeLessThanOrEqual(field.length / 2);
      expect(Math.abs(seat.z)).toBeLessThanOrEqual(field.width / 2);
    }
  });
});

describe("finding a graduate's chair", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s sits in the block named on their record",
    (_id, graduate) => {
      const seat = seatForProfile(blocks, profileFromGraduate(graduate), graduate);
      expect(seat?.blockId).toBe(graduate.seat.zone);
      expect(seat?.row).toBe(graduate.seat.row);
    },
  );

  it("finds a block for every college, gender and degree from the profile alone", () => {
    for (const college of data.colleges) {
      for (const gender of ["male", "female"] as const) {
        for (const degree of ["bachelor", "master", "phd"] as const) {
          const block = blockForProfile(blocks, { gender, degree, collegeCode: college.code });
          expect(block?.collegeCode).toBe(college.code);
          expect(block?.group).toBe(gender === "male" ? "men" : "women");
        }
      }
    }
  });
});

describe("seat zones", () => {
  it("name the zone a split block belongs to", () => {
    expect(zoneOf("CCM-MB")).toBe("CCM-MB");
    expect(zoneOf("CCM-MB-2")).toBe("CCM-MB");
    expect(zoneOf("CCM-MB-10")).toBe("CCM-MB");
  });

  it("give every graduate's seat a zone that has blocks", () => {
    const zones = new Set(blocks.map((block) => zoneOf(block.id)));
    for (const graduate of data.graduates) expect(zones.has(zoneOf(graduate.seat.zone))).toBe(true);
  });
});
