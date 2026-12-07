// Tests for "your night in a minute": every one of the graduates gets a whole night (lot,
// bus, gate, seat, march, way out) with paths to draw and a clock that only moves forward,
// and the route helpers walk paths exactly. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { buildNightScript } from "@/components/moments/night-film/night-script";
import { pathBetween, pathLength, pathUpTo } from "@/components/moments/night-film/night-path";
import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";

const data = getJourneyData();

describe("buildNightScript", () => {
  it("gives every graduate a whole night with a clock that only moves forward", () => {
    for (const graduate of data.graduates) {
      const { shots, walkedMeters } = buildNightScript(
        data,
        profileFromGraduate(graduate),
        graduate,
      );
      expect(shots.map((shot) => shot.stationId)).toEqual(
        expect.arrayContaining(["parking", "gate", "seating", "certificate", "after"]),
      );
      shots.forEach((shot, index) => {
        expect(shot.path.length).toBeGreaterThanOrEqual(2);
        expect(shot.path.flat().every(Number.isFinite)).toBe(true);
        expect(shot.line.length).toBeGreaterThan(0);
        if (index > 0) expect(shot.clock).toBeGreaterThanOrEqual(shots[index - 1].clock);
      });
      expect(walkedMeters).toBeGreaterThan(100);
    }
  });

  it("names the graduate's own seat and place in the march", () => {
    const graduate = data.graduates[0];
    const { shots } = buildNightScript(data, profileFromGraduate(graduate), graduate);
    const line = (id: string) => shots.find((shot) => shot.stationId === id)?.line ?? "";
    expect(line("seating")).toContain(`صف ${graduate.seat.row}`);
    expect(line("certificate")).toMatch(/رقم \d+/);
  });
});

describe("night paths", () => {
  const square: [number, number][] = [
    [0, 0],
    [10, 0],
    [10, 10],
  ];

  it("measures and walks a path", () => {
    expect(pathLength(square)).toBe(20);
    expect(pathUpTo(square, 0.25)).toEqual([
      [0, 0],
      [5, 0],
    ]);
    expect(pathUpTo(square, 0.75)).toEqual([
      [0, 0],
      [10, 0],
      [10, 5],
    ]);
    expect(pathUpTo(square, 1)).toEqual(square);
  });

  it("takes a line's stretch between two stops, in the direction of travel", () => {
    expect(pathBetween(square, [10, 9], [1, 0])).toEqual([
      [10, 9],
      [10, 0],
      [1, 0],
    ]);
    expect(pathBetween(square, [2, 0], [10, 4])).toEqual([
      [2, 0],
      [10, 0],
      [10, 4],
    ]);
  });
});
