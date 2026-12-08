// The judge tour opens from ?tour and starts at once, even before anyone picks a graduate,
// says what to notice on each station, and ends on the shows a judge can try by hand
// (feature 46, built by stream 4).
import { expect, test } from "@playwright/test";

test("the judge tour starts straight away with a sample graduate", async ({ page }) => {
  await page.goto("/?tour");
  await page.getByRole("button", { name: "ابدأ الجولة" }).click();
  const bar = page.getByRole("region", { name: "جولة المحكّمين" });
  await expect(bar).toContainText("المحطة 1 من 11");
  await expect(bar).toContainText("لاحظ:");
  // The tour opens each station's page (beside the station list on wide screens).
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toHaveText(
    "حالة التخرج",
  );
  await bar.getByRole("button", { name: "إنهاء الجولة" }).click();
  await expect(bar).toBeHidden();
});

test("the judge tour ends on the shows to try by hand", async ({ page }) => {
  // Sixteen steps through 3D scenes: on CI's one software-drawn worker that alone can pass the
  // usual minute, so this walk gets two.
  test.setTimeout(120_000);
  await page.goto("/?tour");
  await page.getByRole("button", { name: "ابدأ الجولة" }).click();
  const bar = page.getByRole("region", { name: "جولة المحكّمين" });
  // Paused, the tour moves only on "التالي", so a slow machine's own step timer cannot skip a
  // step between two clicks.
  await bar.getByRole("button", { name: "إيقاف مؤقت" }).click();
  for (let step = 2; step <= 8; step += 1) {
    await bar.getByRole("button", { name: "التالي" }).click();
    await expect(bar).toContainText(`المحطة ${step} من 11`);
  }
  // The seating and march stations play as one stadium stop of four views.
  for (let view = 1; view <= 4; view += 1) {
    await bar.getByRole("button", { name: "التالي" }).click();
    await expect(bar).toContainText(`الملعب ${view} من 4`);
  }
  await bar.getByRole("button", { name: "التالي" }).click();
  await expect(bar).toContainText("المحطة 11 من 11");
  // After the stations: the phone QR screen, then the closing screen over the finished tour.
  await bar.getByRole("button", { name: "التالي" }).click();
  await expect(page.getByRole("dialog", { name: "جرّبها على جوالك" })).toBeVisible();
  await bar.getByRole("button", { name: "التالي" }).click();
  const closing = page.getByRole("dialog", { name: "ما يميّزنا" });
  await expect(closing).toBeVisible();
  // Played again, the closing step runs out and the tour finishes.
  await bar.getByRole("button", { name: "متابعة" }).click();
  await closing.getByRole("button", { name: "إغلاق" }).click();
  const encore = page.getByRole("region", { name: "جرّب العروض بنفسك" });
  await expect(encore).toBeVisible({ timeout: 20_000 });
  await expect(encore.getByRole("button", { name: /افتح بطاقة الخريج/ })).toBeVisible();
});
