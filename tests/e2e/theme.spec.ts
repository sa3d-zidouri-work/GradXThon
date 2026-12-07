// Light is the default look; the moon button switches the whole site to ceremony night, and
// the choice survives a reload on phone, tablet and desktop.
// Requirement: light mode by default with a dark mode switch.
import { expect, test } from "@playwright/test";

test("the site opens light and remembers a switch to dark", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");

  const themeSwitch = page.getByRole("button", { name: "الوضع الليلي" }).filter({ visible: true });
  await themeSwitch.click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(themeSwitch).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await themeSwitch.click();
  await expect(html).toHaveAttribute("data-theme", "light");
});
