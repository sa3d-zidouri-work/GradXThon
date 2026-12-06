// Each graduate finds their own lot and bus from the organizers' instructions: the lot named
// in their parking text, the line that stops there or the stop named in their pickup text.
// Features 20, 21. Owner: stream 7 (campus, buses and exit).
import { describe, expect, it } from "vitest";
import { getJourneyData } from "@/data";
import { detailKeys, findDetailText, textNamesId } from "@/components/exit/station-detail";
import { findYourBus } from "@/components/exit/your-bus";
import { findYourLot } from "@/components/exit/your-lot";
import { findYourPlan } from "@/components/exit/your-plan";
import { dataWithKnownPlans } from "./fixtures";

describe("reading lot numbers out of the organizers' texts", () => {
  it.each([
    ["P71 للطلاب الساكنين خارج الجامعة", "P71", true],
    ["P71 للطلاب", "P7", false],
    ["موقف 59 ثم 42", "42", true],
    ["مبنى 540", "54", false],
  ])("%s names %s: %s", (text, id, names) => {
    expect(textNamesId(text, id)).toBe(names);
  });
});

describe("your lot on the real data", () => {
  it.each(["male", "female"] as const)("the %s lot is the one the parking text names", (gender) => {
    const data = getJourneyData();
    const lot = findYourLot(data, gender);
    const instruction = findDetailText(data, gender, detailKeys.parking) ?? "";
    if (lot) expect(textNamesId(instruction, lot.id)).toBe(true);
    else expect(data.parking.lots.some((each) => textNamesId(instruction, each.id))).toBe(false);
  });
});

describe("your bus", () => {
  const data = dataWithKnownPlans();

  it("takes the line that stops at your lot, and its last stop is the drop-off", () => {
    const bus = findYourBus(data, "male", findYourLot(data, "male"));
    expect(bus?.line.id).toBe("green");
    expect(bus?.pickup.id).toBe("at-p71");
    expect(bus?.dropOff.id).toBe("clinic");
  });

  it("falls back to the stop named in your pickup text", () => {
    const bus = findYourBus(data, "female", null);
    expect(findDetailText(data, "female", detailKeys.pickup)).toContain(bus?.pickup.name);
    expect(bus?.line.id).toBe("pink");
  });

  it("finds nothing while the lines have no stops yet", () => {
    const empty = { ...data, busLines: { ...data.busLines, lines: [] } };
    expect(
      findYourPlan(empty, { gender: "male", collegeCode: "CCM", degree: "bachelor" }).bus,
    ).toBeNull();
  });
});
