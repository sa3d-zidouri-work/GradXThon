// Each station's blueprint view rests on what the station is about: every parking lot around
// the stadium, your seat close up, the stage with the march, your walk to the gate. Only the
// stations about a place open with the picture; the night film reads the rest. Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import { hasPicture } from "@/components/blueprint/blueprint-caption";
import { stationFocus } from "@/components/blueprint/blueprint-focus";
import { buildShapes } from "@/components/blueprint/blueprint-shapes";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";

describe("blueprint focus", () => {
  const data = getJourneyData();
  const profile = { gender: "female", collegeCode: "CCM", degree: "bachelor" } as const;
  const graduate = findGraduate(data, profile);

  it("gives a picture only to the stations about a place", () => {
    const withPicture = data.stations.map((station) => station.id).filter(hasPicture);
    expect(withPicture).toEqual(["rehearsal", "parking", "gate", "seating", "after"]);
  });

  it("comes close on your seat and pins it", () => {
    const focus = stationFocus(data, profile, graduate, "seating");
    expect(focus.camera.span).toBeLessThan(60);
    expect(focus.blockId).not.toBeNull();
    expect(focus.pins).toHaveLength(1);
  });

  it("shows the stage and the march at the rehearsal", () => {
    const focus = stationFocus(data, profile, graduate, "rehearsal");
    expect(focus).toMatchObject({ showsStage: true, showsMarch: true });
  });

  it("frames every parking lot and lights up yours", () => {
    const focus = stationFocus(data, profile, graduate, "parking");
    expect(focus.lotId).not.toBeNull();
    expect(focus.camera.span).toBeGreaterThan(1500);
    expect(focus.pins[0].name).toContain(focus.lotId);
  });

  it("lights up your bus line and the march for the night film", () => {
    expect(stationFocus(data, profile, graduate, "buses").lineId).not.toBeNull();
    expect(stationFocus(data, profile, graduate, "procession")).toMatchObject({
      showsStage: true,
      showsMarch: true,
    });
  });

  it("draws the walk to your gate", () => {
    const focus = stationFocus(data, profile, graduate, "gate");
    expect(focus.paths.length).toBeGreaterThan(0);
    expect(focus.pins.length).toBeGreaterThan(0);
  });

  it("labels every lot and marks one building as the stadium", () => {
    const shapes = buildShapes(data);
    expect(shapes.lots.every((lot) => lot.label.length > 0)).toBe(true);
    expect(shapes.buildings.filter((building) => building.isStadium)).toHaveLength(1);
  });
});
