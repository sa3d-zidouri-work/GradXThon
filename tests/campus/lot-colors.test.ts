// Unit tests for the parking lot colors: like the organizers' approved parking and bus map,
// each lot takes the color of the bus line that serves it, and only the VIP lots, which no
// shuttle serves, take the map's olive. Features 16, 21. Owner: stream 7.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { lotColorOf, lotColorsByLine, unservedLotColor } from "@/three/campus/lot-colors";

describe("parking lot colors", () => {
  const data = getJourneyData();
  const colors = lotColorsByLine(data);
  const categoryOf = new Map(data.parking.lots.map((lot) => [lot.id, lot.categoryId]));

  it("gives a family lot the families' line color", () => {
    const familyLine = data.busLines.lines.find((line) =>
      line.stops.some((stop) => stop.lotIds.includes("59")),
    );
    expect(lotColorOf(colors, "59")).toBe(familyLine?.color);
  });

  it("leaves only the VIP lots without a line", () => {
    const unserved = data.parking.lots.filter(
      (lot) => lotColorOf(colors, lot.id) === unservedLotColor,
    );
    expect(unserved.length).toBeGreaterThan(0);
    unserved.forEach((lot) => expect(categoryOf.get(lot.id)).toBe("vip"));
  });
});
