// The seating layout transcribed from the organizers' CAD plan (scripts/data/seating): every
// mock graduate has a real seat, no two seats overlap, and the counts match the plan.
// Features 11 to 13 (seating station). Owner: stream 1 (data and content).
import { describe, expect, it } from "vitest";
import type { SeatingLayoutFile } from "@/contracts/data-files";
import { getJourneyData } from "@/data";

type SeatBlock = SeatingLayoutFile["blocks"][number];

/** Every seat of a block as [x, z], read the way the layout's note says. */
function seatsOf(block: SeatBlock): [number, number][] {
  const seats: [number, number][] = [];
  for (let row = 0; row < block.rows; row++) {
    for (let number = 0; number < block.seatsPerRow; number++) {
      seats.push([
        block.origin[0] + number * block.seatSpacing,
        block.origin[1] + row * block.rowSpacing,
      ]);
    }
  }
  return seats;
}

const countSeats = (blocks: SeatBlock[]) =>
  blocks.reduce((total, block) => total + block.rows * block.seatsPerRow, 0);

describe("seating layout from the CAD plan", () => {
  const { seating, graduates } = getJourneyData();
  const blockById = new Map(seating.blocks.map((block) => [block.id, block]));

  it("has one block per id, each drawn straight like the plan", () => {
    expect(blockById.size).toBe(seating.blocks.length);
    for (const block of seating.blocks) expect(block.rotationDeg).toBe(0);
  });

  it("seats all 2,988 chairs drawn on the plan", () => {
    expect(countSeats(seating.blocks)).toBe(2988);
  });

  it("matches the plan's count for every men's college", () => {
    const planCounts = { CPG: 165, CCH: 277, CDB: 337, KBS: 348, CCM: 606, CEP: 624 };
    for (const [college, count] of Object.entries(planCounts)) {
      const blocks = seating.blocks.filter((b) => b.collegeCode === college && b.group === "men");
      expect(countSeats(blocks), college).toBe(count);
    }
  });

  it("gives every mock graduate a seat in a block of their college, gender and degree", () => {
    for (const graduate of graduates) {
      const block = blockById.get(graduate.seat.zone);
      expect(block, graduate.seat.zone).toBeDefined();
      if (!block) continue;
      expect(block.collegeCode).toBe(graduate.collegeCode);
      expect(block.group).toBe(graduate.gender === "male" ? "men" : "women");
      expect(block.degreeGroup).toBe(graduate.degree === "bachelor" ? "bachelor" : "graduate");
      expect(graduate.seat.row).toBeLessThanOrEqual(block.rows);
      expect(graduate.seat.number).toBeLessThanOrEqual(block.seatsPerRow);
    }
  });

  it("never puts two seats closer than a chair's width", () => {
    const cellSize = 1;
    const seatsByCell = new Map<string, [number, number][]>();
    const cellOf = (value: number) => Math.floor(value / cellSize);
    for (const seat of seating.blocks.flatMap(seatsOf)) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (const other of seatsByCell.get(`${cellOf(seat[0]) + dx},${cellOf(seat[1]) + dz}`) ??
            []) {
            expect(Math.hypot(seat[0] - other[0], seat[1] - other[1])).toBeGreaterThan(0.45);
          }
        }
      }
      const key = `${cellOf(seat[0])},${cellOf(seat[1])}`;
      seatsByCell.set(key, [...(seatsByCell.get(key) ?? []), seat]);
    }
  });

  it("keeps every seat on the field, with the women's rows north of the men's", () => {
    const halfLength = seating.field.length / 2;
    const halfWidth = seating.field.width / 2;
    const seatsOfGroup = (group: string) =>
      seating.blocks.filter((b) => b.group === group).flatMap(seatsOf);
    for (const [x, z] of seating.blocks.flatMap(seatsOf)) {
      expect(Math.abs(x)).toBeLessThan(halfLength);
      expect(Math.abs(z)).toBeLessThan(halfWidth);
    }
    const southmostWoman = Math.max(...seatsOfGroup("women").map(([, z]) => z));
    const northmostMan = Math.min(...seatsOfGroup("men").map(([, z]) => z));
    expect(southmostWoman).toBeLessThan(northmostMan);
  });
});
