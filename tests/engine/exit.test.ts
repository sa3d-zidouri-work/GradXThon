// Exit windows: each college leaves by its own exit, in walking order, within the transfer
// time. Features 22 and 23.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import {
  getCeremonyNight,
  getExitWindow,
  getProcessionLineUp,
  profileFromGraduate,
} from "@/engine";

const data = getJourneyData();
const night = getCeremonyNight(data);

describe("exit windows for every mock graduate", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s leaves by their own exit, after the ceremony and before the transfer ends",
    (_id, graduate) => {
      const window = getExitWindow(data, profileFromGraduate(graduate))!;
      expect(window.exitName).toBe(graduate.stadiumExit);
      expect(window.leaveAt).toBeGreaterThanOrEqual(night.endsAt);
      expect(window.leaveAt).toBeLessThan(night.transferEndsAt);
      expect(window.isEstimate).toBe(true);
    },
  );
});

describe("exit waves", () => {
  const firstOf = (groupId: string) =>
    getProcessionLineUp(data).find((place) => place.groupId === groupId)!;

  it("lets the first college of each exit leave as soon as the ceremony ends", () => {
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
    expect(menWindow?.leaveAt).toBe(night.endsAt);
    expect(womenWindow?.leaveAt).toBe(night.endsAt);
    expect(menWindow?.exitName).not.toBe(womenWindow?.exitName);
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
