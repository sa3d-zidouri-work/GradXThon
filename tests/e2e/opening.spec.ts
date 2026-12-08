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
  // CI runners draw the 3D in software: when it shows nothing for 7 s the opening steps aside
  // by itself (pictureTimeLimitMs), sometimes just before the click lands. A missed click is
  // fine only if the opening closed; otherwise the click's own error fails the test.
  await opening
    .getByRole("button", { name: "تخطي" })
    .click({ timeout: 10_000 })
    .catch((error: unknown) =>
      expect(opening)
        .toBeHidden({ timeout: 15_000 })
        .catch(() => {
          throw error;
        }),
    );
  // The fade-out runs on animation frames, and CI runners draw WebGL in software, so a frame
  // can take a second or more there: allow the fade the time it needs.
  await expect(opening).toBeHidden({ timeout: 15_000 });
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("navigation", { name: "محطات الرحلة" })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});
