// Where a seat is on the field, from its block in data/seating-layout.json: seat numbers run
// along the block's own x (seatSpacing), rows along its own z (rowSpacing), and the block
// turns by rotationDeg around its origin, which is seat 1 of row 1.
// Feature 10. Owner: stream 6 (procession and figures).
import type { GroundPoint, SeatingLayoutFile } from "@/contracts/data-files";

export type SeatBlock = SeatingLayoutFile["blocks"][number];

export function seatGroundPoint(block: SeatBlock, row: number, seatNumber: number): GroundPoint {
  const along = (seatNumber - 1) * block.seatSpacing;
  const across = (row - 1) * block.rowSpacing;
  const angle = (block.rotationDeg * Math.PI) / 180;
  return [
    block.origin[0] + along * Math.cos(angle) + across * Math.sin(angle),
    block.origin[1] - along * Math.sin(angle) + across * Math.cos(angle),
  ];
}
