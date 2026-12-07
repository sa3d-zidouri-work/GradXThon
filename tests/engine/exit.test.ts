// Exit windows: each college leaves by the procession's exit gate as its march ends, in
// walking order, and heads for its own exit's meeting point. Features 22 and 23.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import {
  getCeremonyNight,
  getExitGateAt,
  getExitWindow,
  getProcessionLineUp,
  getStageCrossingAt,
  profileFromGraduate,
} from "@/engine";

const data = getJourneyData();
const night = getCeremonyNight(data);

describe("exit windows for every mock graduate", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s leaves through the exit gate during the procession, toward their own exit",
    (_id, graduate) => {
      const window = getExitWindow(data, profileFromGraduate(graduate))!;
      expect(window.exitName).toBe(graduate.stadiumExit);
      expect(window.leaveAt).toBeGreaterThan(night.processionStartsAt);
      expect(window.leaveAt).toBeLessThan(night.transferEndsAt);
      expect(window.isEstimate).toBe(true);
    },
  );
});

describe("exit waves", () => {
  const firstOf = (groupId: string) =>
    getProcessionLineUp(data).find((place) => place.groupId === groupId)!;

  it("lets the first college of each group out as soon as its march ends", () => {
    const firstMen = firstOf("men");
    const firstWomen = firstOf("women-bachelor");
    const menWindow = getExitWindow(data, {
      gender: "male",
      collegeCode: firstMen.collegeCode,
      degree: "bachelor",
    });
    const womenWindow = getExitWindow(data, {
      gender: "female",
      collegeCode: firstWomen.collegeCode,
      degree: "bachelor",
    });
    expect(menWindow?.leaveAt).toBe(getExitGateAt(data, firstMen.position));
    expect(womenWindow?.leaveAt).toBe(getExitGateAt(data, firstWomen.position));
    expect(menWindow?.exitName).not.toBe(womenWindow?.exitName);
  });

  it("walks from the stage to the exit gate after crossing it", () => {
    const walkMs = getExitGateAt(data, 0) - getStageCrossingAt(data, 0);
    expect(walkMs).toBeGreaterThan(60_000);
    expect(walkMs).toBeLessThan(10 * 60_000);
  });

  it("sends colleges out in walking order, one wave per college", () => {
    const men = data.graduates.filter((graduate) => graduate.gender === "male");
    const byWalkingOrder = [...men].sort((a, b) => a.collegeOrderInMarch - b.collegeOrderInMarch);
    const leaveTimes = byWalkingOrder.map(
      (graduate) => getExitWindow(data, profileFromGraduate(graduate))!.leaveAt,
    );
    expect(leaveTimes).toEqual([...leaveTimes].sort((a, b) => a - b));
    const colleges = new Set(men.map((graduate) => graduate.collegeCode));
    expect(new Set(leaveTimes).size).toBe(colleges.size);
  });

  it("has no window for a college that is not in the line", () => {
    expect(
      getExitWindow(data, { gender: "male", collegeCode: "XYZ", degree: "bachelor" }),
    ).toBeNull();
  });
});
