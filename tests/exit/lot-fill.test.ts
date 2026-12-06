// Lots fill one after another in their fill order as cars arrive along the crowd curve, and
// stay empty on other days. Feature 21. Owner: stream 7 (campus, buses and exit).
import { describe, expect, it } from "vitest";
import { arrivedShare, estimateAllLotFills, estimateLotFill } from "@/components/exit/lot-fill";
import { onCeremonyDay } from "@/components/exit/ceremony-day";
import { dataWithKnownPlans } from "./fixtures";

const data = dataWithKnownPlans();
const family = data.parking.categories[0];
const day = 24 * 60 * 60 * 1000;

describe("arrivals on ceremony day", () => {
  it("nobody has arrived the day before or before the first slot", () => {
    expect(arrivedShare(data, data.meta.ceremonyStartsAt - day)).toBe(0);
    expect(arrivedShare(data, onCeremonyDay(data, "15:00"))).toBe(0);
  });

  it("everyone has arrived by the ceremony start", () => {
    const total = data.crowd.arrival.reduce((sum, slot) => sum + slot.share, 0);
    expect(arrivedShare(data, data.meta.ceremonyStartsAt)).toBeCloseTo(total);
  });

  it("only grows through the afternoon", () => {
    const shares = ["16:00", "16:30", "17:15", "18:00", "19:00", "19:45"].map((time) =>
      arrivedShare(data, onCeremonyDay(data, time)),
    );
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
  });
});

describe("lot fill", () => {
  it("fills the first lot before the next one gets a car", () => {
    for (const time of ["16:30", "17:30", "18:30", "20:00"]) {
      const [first, second] = estimateLotFill(data, family, onCeremonyDay(data, time));
      if ((second.share ?? 0) > 0) expect(first.share).toBe(1);
    }
  });

  it("is empty on any other day", () => {
    const fills = estimateLotFill(data, family, data.meta.ceremonyStartsAt + 2 * day);
    expect(fills.map((fill) => fill.share)).toEqual([0, 0]);
  });

  it("says unknown when a category has no capacity", () => {
    const fills = estimateAllLotFills(data, data.meta.ceremonyStartsAt);
    expect(fills.get("46")).toBeNull();
    expect(fills.get("59")).toBeGreaterThan(0);
  });
});
