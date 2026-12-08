// Station snapshots on phone, tablet and desktop: a graduate frames a snapshot of today's
// station (a photo, or the stamp alone), shows it on the class wall and finds it in "my
// journey in pictures"; the class wall fills up on ceremony night with the time machine.
// Station snapshots feature (stream 4).
import { expect, type Page, test } from "@playwright/test";

async function startJourney(page: Page) {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريجة" }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toBeVisible();
}

test("a graduate frames a station snapshot and shows it on the class wall", async ({ page }) => {
  await startJourney(page);
  const snapshot = page.locator("#station-snapshot");
  await snapshot.getByRole("button", { name: "الختم فقط" }).click();
  await expect(snapshot.getByRole("img", { name: /^لقطة .* في محطة / })).toBeVisible();

  await snapshot.getByRole("checkbox", { name: "اعرضها في جدار الدفعة" }).check();
  await snapshot.getByRole("button", { name: "افتح جدار الدفعة" }).click();
  const wall = page.getByRole("dialog", { name: "جدار الدفعة 57" });
  await expect(wall.getByText("أنت", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(wall).toBeHidden();

  const album = page.getByRole("region", { name: "رحلتي بالصور" });
  await expect(album.getByText(/1 من 11 حتى الآن/)).toBeVisible();
});

test("a chosen photo is framed in both shapes and can be removed", async ({ page }) => {
  await startJourney(page);
  const snapshot = page.locator("#station-snapshot");
  await snapshot
    .locator('input[type="file"]:not([capture])')
    .setInputFiles("public/photos/sample/caps-toss.jpg");
  const framed = snapshot.getByRole("img", { name: /^لقطة .* في محطة / });
  await expect(framed).toBeVisible();
  await snapshot.getByRole("button", { name: "قصة" }).click();
  await expect(snapshot.getByRole("button", { name: "قصة" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(framed).toBeVisible();

  await snapshot.getByRole("button", { name: "احذفها" }).click();
  await expect(snapshot.getByRole("button", { name: "التقط صورة" })).toBeVisible();
});

test("the class wall fills up on ceremony night", async ({ page }) => {
  await startJourney(page);
  const album = page.getByRole("region", { name: "رحلتي بالصور" });
  await album.getByRole("button", { name: "افتح جدار الدفعة" }).click();
  const wall = page.getByRole("dialog", { name: "جدار الدفعة 57" });
  await wall.getByRole("button", { name: "شاهد الجدار ليلة الحفل" }).click();
  await expect(wall.getByText("تخرّجنا! 🎓")).toBeVisible();
  await expect(wall.getByRole("button", { name: /الأكثر مشاركة الآن/ })).toBeVisible();
});
