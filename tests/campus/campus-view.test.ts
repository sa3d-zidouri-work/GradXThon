// Each campus station frames the right places: your lot, your stop then your line, and the
// stadium when the data has nothing traced yet. Feature 16. Owner: stream 7.
import { describe, expect, it } from "vitest";
import type { Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getCampusView } from "@/three/campus/campus-view";
import { dataWithKnownPlans } from "../exit/fixtures";

const man: Profile = { gender: "male", collegeCode: "CCM", degree: "bachelor" };

describe("campus view", () => {
  const data = dataWithKnownPlans();

  it("parking flies to your lot, then shows it beside the stadium", () => {
    const view = getCampusView(data, man, "parking");
    expect(view.yourLotId).toBe("P71");
    expect(view.cameraStops).toHaveLength(2);
    expect(view.cameraStops[0]).toEqual(data.parking.lots[2].polygon);
  });

  it("buses flies to your stop, then along your line", () => {
    const view = getCampusView(data, man, "buses");
    expect(view.yourLineId).toBe("green");
    expect(view.cameraStops).toEqual([[[10, 95]], data.busLines.lines[0].path]);
  });

  it("shows the stadium when nothing is traced yet", () => {
    const real = getJourneyData();
    const empty = { ...real, busLines: { ...real.busLines, lines: [] } };
    const view = getCampusView(empty, man, "buses");
    expect(view.cameraStops).toHaveLength(1);
  });
});
