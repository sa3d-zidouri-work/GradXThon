// Screen checks for the app shell and station pages on phone, tablet and desktop: student ID
// lookup, keyboard moves, the time machine, the saved bring checklist and easy-read mode
// (features 1, 3, 4, 5, 6, 7 and 43, built by stream 3).
import { expect, test, type Page } from "@playwright/test";

const knownStudentId = "s202077581";
const knownName = "رهف الخالدي";

async function startAsKnownGraduate(page: Page) {
  await page.goto("/");
  await page.getByLabel(/الرقم الجامعي/).fill(knownStudentId);
  await expect(page.getByText(`أهلًا ${knownName}`)).toBeVisible();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();
  await expect(cardTitle(page)).toBeVisible();
}

/** The title of the station card on screen (each card title has the id station-<id>). */
const cardTitle = (page: Page) =>
  page.locator('h2[id^="station-"]').filter({ visible: true }).first();

/** The journey opens on today's station; phones and tablets go back to the list with "رحلتي". */
async function showJourneyList(page: Page) {
  const list = page.getByRole("navigation", { name: "محطات الرحلة" });
  if (!(await list.isVisible())) await page.getByRole("button", { name: "رحلتي" }).first().click();
  await expect(list).toBeVisible();
}

/** Opens today's station from the list when the list is on screen. */
async function openTodayStation(page: Page) {
  const open = page.getByRole("button", { name: "افتح المحطة" });
  // Wait for the page to draw either the list (phones) or the open station (wide screens).
  await expect(open.or(cardTitle(page)).first()).toBeVisible();
  if (await open.isVisible()) await open.click();
  await expect(cardTitle(page)).toBeVisible();
}

/** Today's station: its card on the list, or the station shown beside the list. */
const todayTitle = (page: Page) =>
  page.locator('#today-title, h2[id^="station-"]').filter({ visible: true }).first();

test("a student ID fills the profile and the header greets the graduate", async ({ page }) => {
  await startAsKnownGraduate(page);
  await showJourneyList(page);
  await expect(page.locator("header").getByText(knownName).first()).toBeVisible();
});

test("arrow keys move between stations", async ({ page }) => {
  await startAsKnownGraduate(page);
  await openTodayStation(page);
  const first = await cardTitle(page).textContent();
  await page.keyboard.press("ArrowLeft");
  await expect(cardTitle(page)).not.toHaveText(first ?? "");
  await page.keyboard.press("ArrowRight");
  await expect(cardTitle(page)).toHaveText(first ?? "");
});

test("the time machine jumps to a station's day and back to now", async ({ page }) => {
  await startAsKnownGraduate(page);
  const today = await todayTitle(page).textContent();
  await showJourneyList(page);
  await page.getByRole("button", { name: /آلة الزمن/ }).click();
  await page.getByRole("button", { name: /يوم المحطة 8:/ }).click();
  await expect(cardTitle(page)).toHaveText("الطريق إلى البوابة");
  await page.getByRole("button", { name: /العودة إلى الآن/ }).click();
  await expect(cardTitle(page)).toHaveText(today ?? "");
});

test("the bring checklist stays ticked after reload", async ({ page }) => {
  await startAsKnownGraduate(page);
  await showJourneyList(page);
  await page.getByRole("button", { name: /آلة الزمن/ }).click();
  await page.getByRole("button", { name: /يوم المحطة 8:/ }).click();
  const gown = page.getByRole("checkbox", { name: /زي التخرج كاملًا/ });
  await gown.check();
  await page.reload();
  await openTodayStation(page);
  await expect(page.getByRole("checkbox", { name: /زي التخرج كاملًا/ })).toBeChecked();
});

test("easy-read mode switches on", async ({ page }) => {
  await startAsKnownGraduate(page);
  await showJourneyList(page);
  await page.getByRole("button", { name: /قراءة أسهل/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-easy-read", /.*/);
});

test("the journey fits the screen without sideways scrolling", async ({ page }) => {
  await startAsKnownGraduate(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
