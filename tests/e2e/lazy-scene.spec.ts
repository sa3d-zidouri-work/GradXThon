// The 3D scene of a station loads only when its map step comes near, so a phone opening the
// station does not download and run three.js before it is needed (feature 28, mobile speed).
import { expect, test } from "@playwright/test";

/** 19:30 on ceremony day in Dhahran, when the seating station is today's station. */
const seatingStationLink = "/?g=female&c=CCM&d=bachelor&at=1807806600000";

test("the seating scene mounts when its map step comes near", async ({ page }) => {
  await page.goto(seatingStationLink);
  const mapStep = page.locator("[data-station-scene]");
  await expect(mapStep).toBeAttached();

  const stepIsFarBelow = await mapStep.evaluate(
    (step) => step.getBoundingClientRect().top > window.innerHeight * 2,
  );
  if (stepIsFarBelow) await expect(mapStep.locator("canvas")).toHaveCount(0);

  await mapStep.scrollIntoViewIfNeeded();
  await expect(mapStep.locator("canvas")).toHaveCount(1, { timeout: 20_000 });
});
