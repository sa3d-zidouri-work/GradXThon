// Each station's blueprint view rests on what the station is about: the whole campus for the
// online steps, your seat close up, the stage with the march, your lot and your bus line.
// Owner: stream 3 (app shell and cards).
import { describe, expect, it } from "vitest";
import { stationFocus } from "@/components/blueprint/blueprint-focus";
import { buildShapes, metersLabel } from "@/components/blueprint/blueprint-shapes";
import { getJourneyData } from "@/data";
import { findGraduate } from "@/engine";

describe("blueprint focus", () => {
  const data = getJourneyData();
  const profile = { gender: "female", collegeCode: "CCM", degree: "bachelor" } as const;
  const graduate = findGraduate(data, profile);
  const focus = (id: string) => stationFocus(data, profile, graduate, id);

  it("comes closest on your seat and stays wide for the online steps", () => {
    expect(focus("seating").camera.span).toBeLessThan(60);
    expect(focus("seating").seat).not.toBeNull();
    expect(focus("graduation-status").camera.span).toBeGreaterThan(300);
  });

  it("shows the stage and the march on the certificate station", () => {
    expect(focus("certificate")).toMatchObject({ showsStage: true, showsMarch: true });
  });

  it("lights up your lot when parking and your bus line on the buses station", () => {
    expect(focus("parking").lotId).not.toBeNull();
    expect(focus("buses").lineId).not.toBeNull();
  });

  it("draws the stage and field with the CAD plan's measurements", () => {
    const labels = buildShapes(data).dimensions.map((dimension) => dimension.label);
    expect(labels).toContain(metersLabel(data.seating.stage.width));
    expect(labels).toContain(metersLabel(data.seating.field.length));
  });
});
