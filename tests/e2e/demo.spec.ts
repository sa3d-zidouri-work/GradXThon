// Demo mode for the organizers' pitch order: /?demo opens the title screen with the team and
// the idea, and one button puts the judge into station 1 as the first sample graduate.
// Owner: integration (demo).
import { expect, test } from "@playwright/test";

test("demo mode opens on the title screen and starts at station 1", async ({ page }) => {
  await page.goto("/?demo");
  const title = page.getByRole("dialog", { name: "رحلة الخريج" });
  await expect(title).toBeVisible();
  await title.getByRole("button", { name: /من المحطة 1/ }).click();
  await expect(title).toBeHidden();
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toHaveText(
    "حالة التخرج",
  );
});
