// Smoke test on phone, tablet and desktop: answer the three questions once, open the station
// bar, jump to another station, and come back on reload without being asked again.
import { expect, test } from "@playwright/test";

test("a graduate starts the journey and keeps it after reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /رحلة الخريج/ })).toBeVisible();
  await page.getByRole("radio", { name: "خريجة" }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  // The station bar starts closed, showing the station you are on; open it to see them all.
  const track = page.getByRole("navigation", { name: "محطات الرحلة" });
  await track.getByRole("button", { name: /كل المحطات/ }).click();
  await expect(track.getByRole("listitem").getByRole("button")).toHaveCount(11);
  await track.getByRole("button", { name: /استلام الزي/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "استلام الزي" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
});

test("the page fits the screen without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
