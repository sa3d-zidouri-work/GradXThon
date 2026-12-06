// The opening film on phone, tablet and desktop: it covers the journey the first time it
// opens, "تخطي" closes it, and it never shows again (feature 34, built by stream 8).
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("the opening plays once and skip closes it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريج", exact: true }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  const opening = page.getByRole("dialog");
  await expect(opening).toBeVisible();
  await opening.getByRole("button", { name: "تخطي" }).click();
  await expect(opening).toBeHidden();
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});
