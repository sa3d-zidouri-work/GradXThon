// Every graduate leaves the chairs by the aisles of the organizers' seating plan: a step
// into the legroom, sideways to the nearest aisle, along it past the last chair and on to the
// line-up point, never walking through another chair. Feature 10. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { seatGroundPoint } from "@/three/procession/seat-position";
import { createChairWays } from "@/three/procession/way-to-line";

const data = getJourneyData();
const { blocks } = data.seating;
const start = data.procession.route[0];
const wayToLine = createChairWays(blocks, start).toLine;
const chairs = blocks.flatMap((block) =>
  Array.from({ length: block.rows * block.seatsPerRow }, (_, index) =>
    seatGroundPoint(block, Math.floor(index / block.seatsPerRow) + 1, (index % block.seatsPerRow) + 1),
  ),
);

/** The closest any chair other than your own comes to the walk, in meters. */
function closestChair(points: [number, number][], own: [number, number]): number {
  let closest = Infinity;
  for (let index = 2; index < points.length; index++) {
    const [from, to] = [points[index - 1], points[index]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    for (let walked = 0; walked <= length; walked += 0.1) {
      const share = length === 0 ? 0 : walked / length;
      const [x, z] = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
      for (const chair of chairs) {
        if (chair === own || (chair[0] === own[0] && chair[1] === own[1])) continue;
        closest = Math.min(closest, Math.hypot(chair[0] - x, chair[1] - z));
      }
    }
  }
  return closest;
}

describe("way from the chair to the line", () => {
  it("starts at the chair and ends at the line-up point", () => {
    const block = blocks[0];
    const points = wayToLine(block, 1, 1);
    expect(points[0]).toEqual(seatGroundPoint(block, 1, 1));
    expect(points.at(-1)).toEqual(start);
  });

  it("never brushes past another chair once out of the legroom", () => {
    for (const block of [blocks[0], blocks[20], blocks[40], blocks.at(-1)!]) {
      const row = Math.ceil(block.rows / 2);
      const number = Math.ceil(block.seatsPerRow / 2);
      const points = wayToLine(block, row, number);
      expect(closestChair(points, seatGroundPoint(block, row, number))).toBeGreaterThan(0.3);
    }
  });
});
