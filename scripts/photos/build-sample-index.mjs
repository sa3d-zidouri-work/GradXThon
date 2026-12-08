// Builds the sample album's face index the way an organizer would: opens the organizer page,
// indexes the album in a real browser with the same face model the phones use, saves the index
// to public/photos/sample/index.json, then sorts the album with the sample cast and prints each
// graduate's photo count as a check. Run it after changing the sample photos:
//   npm run dev   (in one terminal)
//   node scripts/photos/build-sample-index.mjs [http://localhost:3000]
// Set CHROMIUM_PATH to reuse a browser that is already installed.
// Feature: find all your photos. Owner: stream 11 (find my photos).
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { format } from "prettier";

const appUrl = process.argv[2] ?? "http://localhost:3000";
const indexPath = "public/photos/sample/index.json";
const timeout = 300_000;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
await page.goto(`${appUrl}/photos/organizer`);

await page.getByRole("button", { name: "افحص صور الألبوم التجريبي" }).click();
await page.getByText("فهرسنا").waitFor({ timeout });
console.log(await page.getByText("فهرسنا").innerText());

const download = page.waitForEvent("download");
await page.getByRole("button", { name: "نزّل فهرس الوجوه" }).click();
await (await download).saveAs(indexPath);
await writeFile(indexPath, await format(await readFile(indexPath, "utf8"), { parser: "json" }));
console.log(`saved ${indexPath}`);

await page.getByRole("button", { name: "استخدم خريجي الألبوم التجريبي" }).click();
await page.locator("[data-graduate-album]").first().waitFor({ timeout });
for (const row of await page.locator("[data-graduate-album]").all()) {
  console.log(
    `${await row.getAttribute("data-graduate-album")}: ${await row.locator("[data-album-count]").innerText()}`,
  );
}
await browser.close();
