// Renders one still view per seat zone from the 3D stadium, for phones too weak for 3D
// (feature 29). Each zone's view is the middle seat at ceremony night, saved as
// public/seat-views/<zone>.jpg. Run it after the seating layout changes:
//   npm run build && npm run start   (in one terminal)
//   node scripts/seat-views/render-seat-views.mjs [http://localhost:3000]
// Set CHROMIUM_PATH to reuse a browser that is already installed.
// Owner: stream 5 (3D stadium and world).
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const appUrl = process.argv[2] ?? "http://localhost:3000";
const outputFolder = "public/seat-views";
const imageSize = { width: 960, height: 600 };
const minutesIntoCeremony = 45;
const storageKey = "gradxthon-journey";
/** Time for the camera to fly to the seat and the screens to paint. */
const settleMs = 4000;

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const zoneOf = (blockId) => blockId.replace(/-\d+$/, "");

/** The first block of every seat zone, which says the zone's college, group and degree. */
function zonesOf(blocks) {
  const zones = new Map();
  for (const block of blocks) if (!zones.has(zoneOf(block.id))) zones.set(zoneOf(block.id), block);
  return zones;
}

/** Epoch ms of a local date and time in the ceremony's time zone. */
function zonedMoment(date, time, timeZone) {
  const guess = new Date(`${date}T${time}:00Z`);
  const offset = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(guess)
    .find((part) => part.type === "timeZoneName")
    .value.replace("GMT", "");
  return Date.parse(`${date}T${time}:00${offset || "Z"}`);
}

function savedJourney(block, moment) {
  const profile = {
    gender: block.group === "women" ? "female" : "male",
    collegeCode: block.collegeCode,
    degree: block.degreeGroup === "bachelor" ? "bachelor" : "master",
  };
  const state = {
    profile,
    simulatedNow: moment,
    selectedStationId: "seating",
    easyRead: false,
    tierOverride: "full",
  };
  return JSON.stringify({ state, version: 1 });
}

const { blocks } = await readJson("data/seating-layout.json");
const { meta } = await readJson("data/stations.json");
const ceremonyStart = zonedMoment(meta.ceremony.date, meta.ceremony.start, meta.timezone);
const moment = ceremonyStart + minutesIntoCeremony * 60_000;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
await mkdir(outputFolder, { recursive: true });

for (const [zone, block] of zonesOf(blocks)) {
  const page = await browser.newPage({ viewport: imageSize, deviceScaleFactor: 1 });
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [storageKey, savedJourney(block, moment)],
  );
  await page.goto(`${appUrl}/#seat-view=${zone}`);
  await page.locator("[data-stadium-scene] canvas").waitFor();
  await page.addStyleTag({
    content:
      "body > :not([data-stadium-scene]), [data-seat-view-overlay] { display: none !important; }",
  });
  await page.waitForTimeout(settleMs);
  await page.screenshot({ path: `${outputFolder}/${zone}.jpg`, type: "jpeg", quality: 70 });
  await page.close();
  console.log(`Saved ${zone}`);
}

await browser.close();
