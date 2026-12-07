// The first visit on phone, tablet and desktop: after the three questions the graduate lands
// straight on the journey's steps, with no film or dialog covering them (the station films
// play only when tapped inside each station).
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("starting the journey goes straight to the steps", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريج", exact: true }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.reload();
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
});
