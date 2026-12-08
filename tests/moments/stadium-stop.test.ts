// The tour's stadium stop turns the seating and march stations into four stadium views in a
// row, in place, each pressing the button a visitor would press, in Arabic and English.
// Organizers' pitch order, step 4. Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { withStadiumStop } from "@/components/moments/tour/stadium-stop";
import { planTourSteps } from "@/components/moments/tour/tour-steps";
import { getJourneyData } from "@/data";
import type { Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";

const data = getJourneyData();
const steps = planTourSteps(data, ["invitations", "seating", "procession", "after"]);
const stopIn = (language: Language) =>
  withStadiumStop(steps, (key: MessageKey, values) => translate(language, key, values));

describe("stadium stop", () => {
  it("puts four views where the seating and march stations were", () => {
    const ids = stopIn("ar").map((step) => step.stationId);
    const seatingAt = steps.findIndex((step) => step.stationId === "seating");
    expect(ids.slice(seatingAt, seatingAt + 4)).toEqual([
      "seating",
      "seating",
      "seating",
      "procession",
    ]);
    expect(ids.slice(seatingAt + 4)).toEqual(
      steps.slice(seatingAt + 2).map((step) => step.stationId),
    );
  });

  it("keeps each station's moment and presses a real button label", () => {
    const seating = steps.find((step) => step.stationId === "seating")!;
    const views = stopIn("en").filter((step) => step.press);
    expect(views).toHaveLength(4);
    expect(views[0].moment).toBe(seating.moment);
    expect(views.map((step) => step.press)).toEqual([
      translate("en", "stadium.viewFromMySeat"),
      translate("en", "moments.modelApart"),
      translate("en", "moments.seatLookName"),
      translate("en", "procession.walkWithMe"),
    ]);
    expect(views[1].title).toBe("Stadium 2 of 4: The stadium, part by part");
  });

  it("keeps the whole tour to about three minutes", () => {
    const seconds = stopIn("ar").reduce((total, step) => total + step.seconds, 0);
    expect(seconds).toBeLessThanOrEqual(180);
  });

  it("leaves the tour as it is without both stations", () => {
    const withoutMarch = steps.filter((step) => step.stationId !== "procession");
    expect(withStadiumStop(withoutMarch, (key) => key)).toBe(withoutMarch);
  });
});
