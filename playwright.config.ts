import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  reporter: "list",
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 25_000,
  expect: { timeout: 7_000 },
  use: {
    browserName: "chromium",
    baseURL: "http://127.0.0.1:4173",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173/",
    timeout: 30_000,
    reuseExistingServer: false,
  },
});
