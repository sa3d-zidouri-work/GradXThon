// Ceremony night on phone, tablet and desktop: the door on the journey home opens the night
// full screen, the panel moves to the next chapter, and closing returns to the journey.
import { expect, test } from "@playwright/test";

test("ceremony night opens full screen and walks its chapters", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريجة" }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();
  await page
    .getByRole("button", { name: /ادخل ليلة الحفل/ })
    .first()
    .click();
  const night = page.getByRole("dialog", { name: "ليلة الحفل" });
  await expect(night).toBeVisible();
  await expect(night.getByRole("heading", { name: /الاستاد الرياضي/ })).toBeVisible();
  await night.getByRole("button", { name: /التالي/ }).click();
  await expect(night.locator('[aria-current="step"]')).toContainText("02");
  await night.getByRole("button", { name: "إغلاق" }).click();
  await expect(night).toBeHidden();
});
