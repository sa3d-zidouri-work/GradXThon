import { describe, expect, it } from "vitest";
import { ceremonyNight } from "@/components/ceremony/ceremony-chapters";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";
import { frameShot } from "@/three/ceremony/frame-shot";

const data = getJourneyData();
const graduate = data.graduates[0];
const profile = {
  gender: graduate.gender,
  collegeCode: graduate.collegeCode,
  degree: graduate.degree,
  graduateId: graduate.id,
} as const;

describe("ceremonyNight", () => {
  it("walks the stadium, zone, seat, route, march and moment in order", () => {
    const night = ceremonyNight(data, profile, findGraduate(data, profile));
    expect(night.chapters.map((chapter) => chapter.id)).toEqual([
      "stadium",
      "zone",
      "seat",
      "route",
      "march",
      "moment",
    ]);
  });

  it("names the graduate's own row and seat and ends the route at their chair", () => {
    const night = ceremonyNight(data, profile, findGraduate(data, profile));
    const seat = night.chapters.find((chapter) => chapter.id === "seat");
    expect(seat?.title).toBe(`الصف ${graduate.seat.row} · المقعد ${graduate.seat.number}`);
    expect(night.route.at(-1)).toEqual([night.seat?.x, night.seat?.z]);
    expect(night.zone.length).toBeGreaterThan(0);
  });
});

describe("frameShot", () => {
  it("looks at the middle of the points from the asked direction and height", () => {
    const shot = frameShot(
      "test",
      [
        [-10, 0],
        [10, 0],
      ],
      { from: [1, 0], elevation: 45 },
    );
    expect(shot.target).toEqual([0, 0, 0]);
    expect(shot.position[0]).toBeGreaterThan(0);
    expect(shot.position[1]).toBeCloseTo(shot.position[0]);
    expect(shot.position[2]).toBeCloseTo(0);
  });
});
