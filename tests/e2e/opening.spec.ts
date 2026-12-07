// The first visit on phone, tablet and desktop: after the three questions the graduate lands
// straight on today's station, with no film or dialog covering it (the station films and the
// opening show play only when tapped).
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("starting the journey goes straight to the steps", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريج", exact: true }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  const todayStation = page.locator('h2[id^="station-"]').filter({ visible: true });
  await expect(todayStation).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.reload();
  await expect(todayStation).toBeVisible();
});
