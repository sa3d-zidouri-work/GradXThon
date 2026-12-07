// Smoke test on phone, tablet and desktop: answer the three questions once, land on a
// station card, jump to another station from the list, and come back on reload without being
// asked again.
import { expect, test } from "@playwright/test";

test("a graduate starts the journey and keeps it after reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /رحلة الخريج/ })).toBeVisible();
  await page.getByRole("radio", { name: "خريجة" }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  // The journey opens on today's station; phones and tablets go back to the list with "رحلتي".
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toBeVisible();
  const track = page.getByRole("navigation", { name: "محطات الرحلة" });
  if (!(await track.isVisible())) await page.getByRole("button", { name: "رحلتي" }).first().click();
  // The station bar starts closed, showing the station you are on; open it to see them all.
  await track.getByRole("button", { name: /كل المحطات/ }).click();
  await expect(track.getByRole("listitem").getByRole("button")).toHaveCount(11);
  await track.getByRole("button", { name: /استلام الزي/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "استلام الزي" })).toBeVisible();

  await page.reload();
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toBeVisible();
});

test("the page fits the screen without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
