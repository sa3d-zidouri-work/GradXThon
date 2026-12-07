// The judge tour opens from ?tour and starts at once, even before anyone picks a graduate
// (feature 46, built by stream 4).
import { expect, test } from "@playwright/test";

test("the judge tour starts straight away with a sample graduate", async ({ page }) => {
  await page.goto("/?tour");
  await page.getByRole("button", { name: "ابدأ الجولة" }).click();
  const bar = page.getByRole("region", { name: "جولة المحكّمين" });
  await expect(bar).toContainText("المحطة 1 من 11");
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
  await bar.getByRole("button", { name: "إنهاء الجولة" }).click();
  await expect(bar).toBeHidden();
});
