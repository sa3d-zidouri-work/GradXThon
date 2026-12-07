// The procession plan draws the engine's line-up exactly: one walker per place, flags as in
// the line-up charts, your place for a known graduate or your college for a typed profile,
// and a time window that holds every walk. Features 10 and 14. Owner: stream 6.
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { getProcessionLineUp, getYourMoment, profileFromGraduate } from "@/engine";
import { buildProcessionPlan } from "@/three/procession/procession-plan";

const data = getJourneyData();
const lineUp = getProcessionLineUp(data);
const graduate = data.graduates[0];
const plan = buildProcessionPlan(data, profileFromGraduate(graduate), graduate);

describe("procession plan", () => {
  it("has one walker per place in the engine's line-up, in order", () => {
    expect(plan.walkers.map((walker) => walker.position)).toEqual(
      lineUp.map((place) => place.position),
    );
  });

  it("puts the known graduate at the engine's place", () => {
    expect(plan.yourPlace).toEqual({
      position: getYourMoment(data, graduate)!.positionInLine,
      exact: true,
    });
  });

  it("falls back to the first place of your college for a typed profile", () => {
    const typed = buildProcessionPlan(
      data,
      { ...profileFromGraduate(graduate), graduateId: undefined },
      null,
    );
    expect(typed.yourPlace?.exact).toBe(false);
    expect(lineUp[typed.yourPlace!.position].collegeCode).toBe(graduate.collegeCode);
  });

  it("gives the men two flags per college and each women's group one", () => {
    const menColleges = new Set(
      lineUp.filter((place) => place.groupId === "men").map((place) => place.collegeCode),
    );
    const womenGroups = new Set(
      lineUp.filter((place) => place.groupId !== "men").map((place) => place.groupId),
    );
    expect(plan.sections).toHaveLength(menColleges.size * 2 + womenGroups.size);
    expect(plan.sections[0].firstPosition).toBe(0);
  });

  it("dresses women's places in the headscarf variant", () => {
    const blockGroup = new Map(data.seating.blocks.map((block) => [block.id, block.group]));
    for (const [index, place] of lineUp.entries()) {
      const expected = blockGroup.get(place.blockId) === "women" ? "female" : "male";
      expect(plan.walkers[index].variant).toBe(expected);
    }
  });

  it("opens its time window before the first walker leaves and closes after the last is out", () => {
    for (const walker of [plan.walkers[0], plan.walkers[plan.walkers.length - 1]]) {
      expect(plan.window.from).toBeLessThan(plan.timeline.leavesSeatAt(walker));
      expect(plan.window.to).toBeGreaterThan(plan.timeline.throughExitGateAt(walker));
    }
  });
});
