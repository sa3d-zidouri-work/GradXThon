// Each campus station frames the right places: your lot, your stop then your line, your walk
// to your seat, and the stadium when the data has nothing traced yet. Features 16, 18.
// Owner: stream 7.
import { describe, expect, it } from "vitest";
import type { Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getCampusView } from "@/three/campus/campus-view";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { dataWithKnownPlans } from "../exit/fixtures";

const man: Profile = { gender: "male", collegeCode: "CCM", degree: "bachelor" };

describe("campus view", () => {
  const data = dataWithKnownPlans();

  it("parking flies to your lot, then shows it beside the stadium", () => {
    const view = getCampusView(data, man, null, "parking");
    expect(view.yourLotId).toBe("P71");
    expect(view.cameraStops).toHaveLength(2);
    expect(view.cameraStops[0]).toEqual(data.parking.lots[2].polygon);
  });

  it("buses flies to your stop, follows your line in pieces and ends at the drop-off", () => {
    const view = getCampusView(data, man, null, "buses");
    const line = data.busLines.lines[0];
    expect(view.yourLineId).toBe("green");
    expect(view.cameraStops[0]).toEqual([line.stops[0].position]);
    expect(view.cameraStops.at(-1)).toEqual([line.stops[1].position]);
    expect(view.mapFocus).toEqual(expect.arrayContaining([line.path[0], line.path[1]]));
  });

  it("gate draws your walk from the gathering building and pins the gate", () => {
    const view = getCampusView(data, man, null, "gate");
    expect(view.walkPaths).toEqual([data.campus.arrivalPlans[0].walkPath]);
    expect(view.pins.map((pin) => pin.name)).toContain(data.meta.gates[2].name);
  });

  it("walk mode goes from the gathering building through your gate to your seat", () => {
    const view = getCampusView(data, man, null, "gate");
    const seat = seatForProfile(data.seating.blocks, man, null);
    expect(seat).not.toBeNull();
    expect(view.walkRoute.slice(0, -2)).toEqual(data.campus.arrivalPlans[0].walkPath);
    expect(view.walkRoute.at(-1)).toEqual([seat?.x, seat?.z]);
  });

  it("after plays the exit crowd and pins your family meeting point", () => {
    const view = getCampusView(data, man, null, "after");
    expect(view.showsExitCrowd).toBe(true);
    expect(view.pins[0].name).toBe("ساحة العيادة");
  });

  it("shows the stadium when nothing is traced yet", () => {
    const real = getJourneyData();
    const empty = { ...real, busLines: { ...real.busLines, lines: [] } };
    const view = getCampusView(empty, man, null, "buses");
    expect(view.cameraStops).toHaveLength(1);
  });
});
