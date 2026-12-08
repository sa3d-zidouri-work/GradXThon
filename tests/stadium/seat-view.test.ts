// Seat views sit at eye height over the chair and look toward the stage; the family view
// looks from the main stand down at the graduate's chair. Features 12 and 13. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { allSeats } from "@/three/stadium/seat-layout";
import {
  blockViewShot,
  chairViewShot,
  familyViewShot,
  standViewShot,
} from "@/three/stadium/seat-view";
import { isLifeSizeShot } from "@/three/world/camera-shots";

const { blocks, stage } = getJourneyData().seating;
const seats = allSeats(blocks);

describe("seat views", () => {
  it.each(
    seats.filter((_, index) => index % 97 === 0).map((seat) => [seat.blockId, seat] as const),
  )("a chair in %s sees the stage from eye height", (_id, seat) => {
    const shot = chairViewShot(seat, stage);
    expect(shot.position[1]).toBeGreaterThan(1);
    expect(shot.position[1]).toBeLessThan(1.4);
    const lookX = shot.target[0] - shot.position[0];
    expect(lookX).toBeLessThan(0); // the stage is at -x
    expect(isLifeSizeShot(shot)).toBe(true);
  });

  it("lifts a stand view above the tapped step", () => {
    const shot = standViewShot([10, 4, -60], stage);
    expect(shot.position[1]).toBeGreaterThan(4);
    expect(isLifeSizeShot(shot)).toBe(true);
  });

  it("points the family view from the south stand at the chair", () => {
    const seat = seats[0];
    const shot = familyViewShot(seat);
    expect(isLifeSizeShot(shot)).toBe(true);
    expect(shot.position[2]).toBeGreaterThan(50);
    expect(shot.target[0]).toBe(seat.x);
    expect(shot.target[2]).toBe(seat.z);
  });
});

describe("the block close-up on the way into a seat", () => {
  it.each(blocks.map((block) => [block.id, block] as const))(
    "%s looks along the block toward the stage from behind and above it",
    (_, block) => {
      const shot = blockViewShot(block);
      const blockSeats = seats.filter((seat) => seat.blockId === block.id);
      const farEnd = Math.max(...blockSeats.map((seat) => seat.x));
      expect(shot.position[0]).toBeGreaterThan(farEnd);
      expect(shot.position[1]).toBeGreaterThan(5);
      expect(shot.target[0]).toBeLessThan(shot.position[0]);
      expect(isLifeSizeShot(shot)).toBe(false);
    },
  );
});
