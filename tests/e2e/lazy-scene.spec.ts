// The 3D scene of a station loads only when it comes near the screen, so a phone opening the
// station does not download and run the scene before it is needed (feature 28, mobile speed).
import { expect, test } from "@playwright/test";

/** 19:30 on ceremony day in Dhahran, when the seating station is today's station. */
const seatingStationLink = "/?g=female&c=CCM&d=bachelor&at=1807806600000";

test("the seating scene mounts when it comes near the screen", async ({ page }) => {
  await page.goto(seatingStationLink);
  const sceneBox = page.locator("[data-station-scene]");
  await expect(sceneBox).toBeAttached();

  const sceneIsFarBelow = await sceneBox.evaluate(
    (box) => box.getBoundingClientRect().top > window.innerHeight * 1.5,
  );
  if (sceneIsFarBelow) await expect(sceneBox.locator("canvas")).toHaveCount(0);

  await sceneBox.scrollIntoViewIfNeeded();
  await expect(sceneBox.locator("canvas")).toHaveCount(1, { timeout: 20_000 });
});
