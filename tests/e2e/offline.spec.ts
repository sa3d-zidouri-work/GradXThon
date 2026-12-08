// Offline check on phone, tablet and desktop: after one visit the journey opens with no
// network, as it must at the stadium (feature 30), and the family link page is served.
import { expect, test } from "@playwright/test";

test("after one visit the journey opens with no network", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /رحلة الخريج/ })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const saved = await Promise.all((await caches.keys()).map((name) => caches.open(name)));
        const files = (await Promise.all(saved.map((cache) => cache.keys()))).flat();
        return files.filter((file) => file.url.includes("/_next/static/")).length;
      }),
    )
    .toBeGreaterThan(0);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: /رحلة الخريج/ })).toBeVisible();
});

test("the family link page is served", async ({ page }) => {
  const response = await page.goto("/family");
  expect(response?.status()).toBe(200);
});
