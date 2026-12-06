// Where every graduate chair stands, read from the seat blocks in data/seating-layout.json.
// Plain math, no 3D objects, so the 3D chairs, the seat views and the 2D map all agree.
// Features 11, 12 and 9. Owner: stream 5 (3D stadium and world).
//
// How a block is read: seat (row r, number n) sits at
//   origin + ((n - 1) × seatSpacing along +x, (r - 1) × rowSpacing along +z),
// then the block turns by rotationDeg about its origin (counter-clockwise seen from above,
// the three.js rotation about +y). Every chair faces the stage (-x).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import type { Graduate, Profile } from "@/contracts/domain";

export type SeatBlock = SeatingLayoutFile["blocks"][number];

/** One chair on the field. */
export interface SeatSpot {
  blockId: string;
  collegeCode: string;
  row: number;
  number: number;
  x: number;
  z: number;
}

export function seatPosition(block: SeatBlock, row: number, number: number): [number, number] {
  const along = (number - 1) * block.seatSpacing;
  const across = (row - 1) * block.rowSpacing;
  const angle = (block.rotationDeg * Math.PI) / 180;
  const x = block.origin[0] + along * Math.cos(angle) + across * Math.sin(angle);
  const z = block.origin[1] - along * Math.sin(angle) + across * Math.cos(angle);
  return [x, z];
}

/** Every chair of every block, block by block, row by row. */
export function allSeats(blocks: SeatBlock[]): SeatSpot[] {
  const seats: SeatSpot[] = [];
  for (const block of blocks) {
    for (let row = 1; row <= block.rows; row += 1) {
      for (let number = 1; number <= block.seatsPerRow; number += 1) {
        const [x, z] = seatPosition(block, row, number);
        seats.push({ blockId: block.id, collegeCode: block.collegeCode, row, number, x, z });
      }
    }
  }
  return seats;
}

/** The middle of a block on the ground. */
export function blockCenter(block: SeatBlock): [number, number] {
  return seatPosition(block, (block.rows + 1) / 2, (block.seatsPerRow + 1) / 2);
}

/** The four ground corners of a block (for the 2D map and glow plates). */
export function blockCorners(block: SeatBlock, margin = 0.4): [number, number][] {
  const first = 1 - margin / block.seatSpacing;
  const lastSeat = block.seatsPerRow + margin / block.seatSpacing;
  const firstRow = 1 - margin / block.rowSpacing;
  const lastRow = block.rows + margin / block.rowSpacing;
  return [
    seatPosition(block, firstRow, first),
    seatPosition(block, firstRow, lastSeat),
    seatPosition(block, lastRow, lastSeat),
    seatPosition(block, lastRow, first),
  ];
}

/** The block a profile belongs to: its college, men or women, bachelor or graduate studies. */
export function blockForProfile(blocks: SeatBlock[], profile: Profile): SeatBlock | null {
  const group = profile.gender === "female" ? "women" : "men";
  const degreeGroup = profile.degree === "bachelor" ? "bachelor" : "graduate";
  return (
    blocks.find(
      (block) =>
        block.collegeCode === profile.collegeCode &&
        block.group === group &&
        block.degreeGroup === degreeGroup,
    ) ??
    blocks.find((block) => block.collegeCode === profile.collegeCode && block.group === group) ??
    null
  );
}

/**
 * The graduate's own chair when we know them; otherwise the middle chair of their block, so
 * a visitor who only answered the three questions still sees where they will sit.
 */
export function seatForProfile(
  blocks: SeatBlock[],
  profile: Profile,
  graduate: Graduate | null,
): SeatSpot | null {
  const known = graduate && blocks.find((block) => block.id === graduate.seat.zone);
  if (graduate && known) {
    const [x, z] = seatPosition(known, graduate.seat.row, graduate.seat.number);
    const { row, number } = graduate.seat;
    return { blockId: known.id, collegeCode: known.collegeCode, row, number, x, z };
  }
  const block = blockForProfile(blocks, profile);
  if (!block) return null;
  const row = Math.ceil(block.rows / 2);
  const number = Math.ceil(block.seatsPerRow / 2);
  const [x, z] = seatPosition(block, row, number);
  return { blockId: block.id, collegeCode: block.collegeCode, row, number, x, z };
}

/**
 * The seat zone a block belongs to. A zone too big for one regular block is split into
 * blocks named after it with a number, e.g. "CCM-MB", "CCM-MB-2", "CCM-MB-3".
 */
export function zoneOf(blockId: string): string {
  return blockId.replace(/-\d+$/, "");
}
