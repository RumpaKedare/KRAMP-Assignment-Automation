// @ts-check
require("dotenv").config();
const fs = require("fs");
const { defineConfig, devices } = require("@playwright/test");

const localBrowserExecutable = [
  process.env.PW_BROWSER_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => p && fs.existsSync(p));

module.exports = defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 1,
  timeout: 30_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL:
      process.env.BASE_URL || "https://qa-task.demo.kramp.com/shop-nl/nl",
    httpCredentials: {
      username: process.env.HTTP_USERNAME || "feature-demo",
      password: process.env.HTTP_PASSWORD || "demo",
    },
    headless: false,
    screenshot: "only-on-failure",
    video: "off",
    trace: "on-first-retry",
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    ignoreHTTPSErrors: true,
    viewport: null,
    launchOptions: {
      args: ["--start-maximized", "--start-fullscreen"],
      ...(localBrowserExecutable
        ? { executablePath: localBrowserExecutable }
        : {}),
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // I am using this to keep the browser window full-size, instead of forcing the tiny default mobile viewport as the locator was getting untraced.
        viewport: null,
        deviceScaleFactor: undefined,
        isMobile: false,
        hasTouch: false,
      },
    },
  ],
});
