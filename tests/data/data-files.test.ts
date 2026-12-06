// Every file in /data matches its contract, and the organizer files keep their shape.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";

describe("data files", () => {
  const data = getJourneyData();

  it("loads all 11 stations in order", () => {
    expect(data.stations.map((station) => station.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
  });

  it("loads all 151 mock graduates", () => {
    expect(data.graduates).toHaveLength(151);
  });

  it("knows every college a graduate belongs to", () => {
    const codes = new Set(data.colleges.map((college) => college.code));
    for (const graduate of data.graduates) expect(codes).toContain(graduate.collegeCode);
  });

  it("has a seat block for every graduate's seat zone", () => {
    const zones = new Set(data.seating.blocks.map((block) => block.id));
    for (const graduate of data.graduates) expect(zones).toContain(graduate.seat.zone);
  });

  it("reads the ceremony start as 8 PM Riyadh time", () => {
    expect(new Date(data.meta.ceremonyStartsAt).toISOString()).toBe("2027-04-15T17:00:00.000Z");
  });
});
