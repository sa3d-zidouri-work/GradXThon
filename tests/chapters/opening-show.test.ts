// Tests for "the stadium finds you" opening (feature 34): the lights come on in order, the
// camera and the follow spot both end on the graduate's own chair, for every sample graduate,
// and the greeting names the right row and seat. Owner: stream 8 (chapters and card objects).
import { describe, expect, it } from "vitest";
import {
  cameraAt,
  cameraPoses,
  lightingAt,
  openingCues,
  showCues,
  skyLightAt,
  spotAt,
  spotPath,
} from "@/components/chapters/opening/opening-script";
import { searchingLine, welcomeWords } from "@/components/chapters/opening/opening-words";
import { getJourneyData } from "@/data";
import { findCollege } from "@/engine";
import { seatForProfile } from "@/three/stadium/seat-layout";

const data = getJourneyData();
const stageFront = data.seating.stage.center[0] + data.seating.stage.depth / 2;

describe("the opening's lights", () => {
  it("start dark but never fully off, then light mast by mast before the show", () => {
    expect(skyLightAt(0)).toBeCloseTo(0.12);
    expect(skyLightAt(openingCues.showOn)).toBe(1);
    expect(lightingAt(0)).toEqual({ night: 0.02, show: 0, crowd: 1 });
    const nights = openingCues.mastsOn.map((cue) => lightingAt(cue).night);
    expect(nights).toEqual([0.25, 0.5, 0.75, 1]);
    expect(lightingAt(openingCues.showOn - 0.01).show).toBe(0);
    expect(lightingAt(openingCues.showOn).show).toBe(1);
  });

  it("lists every cue once, in time order", () => {
    expect([...showCues].sort((a, b) => a - b)).toEqual(showCues);
    expect(new Set(showCues).size).toBe(showCues.length);
  });
});

describe("the camera and the follow spot", () => {
  it("both end on each sample graduate's own chair", () => {
    for (const graduate of data.graduates) {
      const profile = { ...graduate, graduateId: graduate.id };
      const seat = seatForProfile(data.seating.blocks, profile, graduate);
      expect(seat, graduate.id).not.toBeNull();
      const point: [number, number] = [seat!.x, seat!.z];

      const spot = spotAt(openingCues.seatFound, spotPath(point, stageFront));
      expect(spot.point[0]).toBeCloseTo(point[0], 5);
      expect(spot.point[1]).toBeCloseTo(point[1], 5);
      expect(spot.brightness).toBe(1);

      const landed = cameraAt(openingCues.diveEnd, cameraPoses(point, 16 / 9));
      expect(landed.position[0]).toBeGreaterThan(point[0]);
      expect(landed.target[0]).toBeLessThan(point[0]);
    }
  });

  it("keeps the spot off until just before the sweep", () => {
    const path = spotPath([10, 10], stageFront);
    expect(spotAt(0, path).brightness).toBe(0);
    expect(spotAt(openingCues.sweepStart, path).brightness).toBe(1);
  });

  it("steps back on a portrait phone so the whole stadium fits", () => {
    const wide = (aspect: number) => cameraPoses([0, 0], aspect)[1].position[1];
    expect(wide(9 / 19.5)).toBeGreaterThan(wide(16 / 9));
  });
});

describe("the greeting", () => {
  const graduate = data.graduates[0];
  const college = findCollege(data, graduate.collegeCode);

  it("names a known graduate's row and seat, on screen and on the stadium screens", () => {
    const profile = { ...graduate, graduateId: graduate.id };
    const seat = seatForProfile(data.seating.blocks, profile, graduate)!;
    const words = welcomeWords(profile, graduate, college, seat, data.meta.batch);
    expect(words.name).toBe(graduate.name);
    expect(words.details[0]).toBe(`صف ${graduate.seat.row} · مقعد ${graduate.seat.number}`);
    expect(words.spoken).toContain(graduate.name.split(" ")[0]);
    expect(words.screen.name).toBe(graduate.name);
  });

  it("greets someone without a student ID at their college's seats", () => {
    const profile = {
      gender: "female" as const,
      collegeCode: graduate.collegeCode,
      degree: "bachelor" as const,
    };
    const seat = seatForProfile(data.seating.blocks, profile, null)!;
    const words = welcomeWords(profile, null, college, seat, data.meta.batch);
    expect(words.name).toBe(`خريجة الدفعة ${data.meta.batch}`);
    expect(words.line).toContain("خريجات كليتك");
    expect(words.details).toContain(college!.name);
  });

  it("counts the chairs it searches", () => {
    expect(searchingLine(2988)).toContain("2,988");
  });
});
