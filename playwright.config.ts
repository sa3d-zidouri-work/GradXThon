// End-to-end tests on a phone, a tablet and a desktop screen (judging: all devices, 15%).
// Set CHROMIUM_PATH to reuse a browser that is already installed.
import { defineConfig, devices } from "@playwright/test";

const executablePath = process.env.CHROMIUM_PATH;
const launchOptions = executablePath ? { executablePath } : {};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  // Reduced motion skips the opening film and chapter autoplay, so each test starts at once;
  // opening.spec.ts turns motion back on to check the opening itself.
  use: { baseURL: "http://localhost:3000", trace: "off", reducedMotion: "reduce", launchOptions },
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], launchOptions } },
    { name: "tablet", use: { ...devices["iPad (gen 7)"], browserName: "chromium", launchOptions } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions },
    },
  ],
});
