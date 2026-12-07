// The procession data agrees with the seating and the station times: the route circles every
// seat, crosses the stage, ends at the exit gate, and every graduate has walked before the
// procession station closes.
// Features 10, 14 and 15 (data). Owner: stream 1 (data and content).
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";

describe("procession data", () => {
  const { procession, seating, stations, meta } = getJourneyData();
  const xs = procession.route.map(([x]) => x);
  const zs = procession.route.map(([, z]) => z);

  it("runs around every seat and ends at the exit gate in the stadium's wall", () => {
    const [exitX, exitZ] = procession.route.at(-1)!;
    const wallRadius = 84.8;
    expect(Math.hypot(Math.abs(exitX) - 36.2, exitZ)).toBeCloseTo(wallRadius, 0);
    for (const block of seating.blocks) {
      const east = block.origin[0] + (block.seatsPerRow - 1) * block.seatSpacing;
      const south = block.origin[1] + (block.rows - 1) * block.rowSpacing;
      expect(block.origin[0]).toBeGreaterThan(Math.min(...xs));
      expect(east).toBeLessThan(Math.max(...xs));
      expect(block.origin[1]).toBeGreaterThan(Math.min(...zs));
      expect(south).toBeLessThan(Math.max(...zs));
    }
  });

  it("crosses the stage on the route", () => {
    const { center, depth, width } = seating.stage;
    const [x, z] = procession.stageCrossing;
    expect(Math.abs(x - center[0])).toBeLessThan(depth / 2);
    expect(Math.abs(z - center[1])).toBeLessThan(width / 2);
    expect(procession.route).toContainEqual(procession.stageCrossing);
  });

  it("lets every seated graduate walk before the procession station closes", () => {
    const seats = seating.blocks.reduce((total, b) => total + b.rows * b.seatsPerRow, 0);
    const lastWalkAt =
      meta.ceremonyStartsAt +
      procession.startOffsetMinutes * 60_000 +
      seats * procession.paceSecondsPerGraduate * 1000;
    const processionStation = stations.find((station) => station.id === "procession");
    expect(lastWalkAt).toBeLessThan(processionStation?.closesAt ?? 0);
  });
});
