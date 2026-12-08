// The "صوري" page and the organizer's sort, on the sample album of fictional graduates: one
// selfie finds that graduate's photos, "ليست أنا" removes one, and the organizer gets one album
// per graduate; in English the page and the sample album speak English.
// Feature: find all your photos. Owner: integration (written by stream 11).
import { expect, test } from "@playwright/test";

test("a sample graduate finds their photos and removes a wrong one", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/photos");
  await page.getByRole("button", { name: "أوافق، لنبدأ" }).click();
  await page.getByRole("button", { name: "عبدالله البقمي" }).click();
  await expect(page.getByRole("heading", { name: "وجدنا لك 4 صور" })).toBeVisible({
    timeout: 90_000,
  });
  await page.getByRole("button", { name: /تحية للمدرجات/ }).click();
  await page.getByRole("button", { name: "ليست أنا" }).click();
  await expect(page.getByRole("heading", { name: "وجدنا لك 3 صور" })).toBeVisible();
});

test("the organizer sorts the sample album into one album per graduate", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/photos/organizer");
  await page.getByRole("button", { name: "افحص صور الألبوم التجريبي" }).click();
  await expect(page.getByText("فهرسنا 12 صورة")).toBeVisible({
    timeout: 200_000,
  });
  await page.getByRole("button", { name: "استخدم خريجي الألبوم التجريبي" }).click();
  await expect(page.locator("[data-graduate-album]")).toHaveCount(3, {
    timeout: 30_000,
  });
});

test("the photos page and its sample album read in English", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "gradxthon-journey",
      JSON.stringify({ state: { language: "en" }, version: 2 }),
    ),
  );
  await page.goto("/photos");
  await expect(
    page.getByRole("heading", { name: "My photos from the ceremony night" }),
  ).toBeVisible();
  await expect(
    page.getByText("Album: Sample album from the ceremony night (12 photos)"),
  ).toBeVisible();
  await page.getByRole("button", { name: "I agree, let's start" }).click();
  await expect(page.getByRole("heading", { name: "One photo of your face" })).toBeVisible();
});
