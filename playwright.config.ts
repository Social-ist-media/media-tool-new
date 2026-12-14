import { defineConfig } from "@playwright/test";

/**
 * End-to-end proof of the core flow (register → connect → publish → history).
 *
 * `E2E_BASE_URL` points the run at any deployment (preview or production).
 * When it is unset, Playwright starts `npm run dev` on 127.0.0.1:8080, which
 * uses the embedded PGLite database when `DATABASE_URL` is absent, so the run
 * needs no credentials and leaves nothing behind.
 */
const LOCAL_URL = "http://127.0.0.1:8080";
const baseURL = process.env.E2E_BASE_URL?.replace(/\/$/, "") || LOCAL_URL;
const startsLocalServer = baseURL === LOCAL_URL;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: startsLocalServer
    ? {
        command: "npm run dev",
        url: `${LOCAL_URL}/api/v1/health`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        stdout: "ignore",
        stderr: "pipe",
      }
    : undefined,
});
