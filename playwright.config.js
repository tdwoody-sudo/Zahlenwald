import { defineConfig, devices } from "@playwright/test";

const chromium = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
export default defineConfig({
  testDir: "./browser",
  webServer: { command: "npm start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI },
  use: { baseURL: "http://localhost:3000", actionTimeout: 5000, launchOptions: chromium ? { executablePath: chromium } : {} },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "touch", use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" } },
    ...(process.env.K1_VISUAL === "1" ? [{
      name: "tablet", use: { ...devices["iPad (gen 7) landscape"], defaultBrowserType: "chromium" }
    }] : [])
  ]
});
