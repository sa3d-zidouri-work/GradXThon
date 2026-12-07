// Lot names on screen: sign numbers stay as they are, and lots known only by an id get their
// Arabic name, so no raw id shows in the fill order. Feature 21. Owner: stream 7.
import { describe, expect, it } from "vitest";
import { lotLabel } from "@/components/exit/lot-label";
import { getJourneyData } from "@/data";

const data = getJourneyData();

describe("lot label", () => {
  it.each(["59", "59B", "P1", "P2-1"])("keeps the sign number %s", (lotId) => {
    expect(lotLabel(data, lotId)).toBe(lotId);
  });

  it("shows every lot in a fill order without Latin letters beyond a sign number", () => {
    const shown = data.parking.categories.flatMap((category) =>
      category.fillOrder.map((lotId) => lotLabel(data, lotId)),
    );
    for (const label of shown) expect(label).toMatch(/^([A-Z]?\d+[A-Z0-9-]*|[^A-Za-z]+)$/);
  });

  it("drops the note in brackets from a lot's name", () => {
    const lot = data.parking.lots.find((candidate) => !/^[A-Z]?\d/i.test(candidate.id));
    expect(lot).toBeDefined();
    expect(lotLabel(data, lot!.id)).not.toContain("(");
  });
});
