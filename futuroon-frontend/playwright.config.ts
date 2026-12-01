import { defineConfig, devices } from "@playwright/test";

// Portas dedicadas ao e2e: o dev server do ./dev.sh ocupa a 3000 e o e2e
// não pode reaproveitá-lo, sob pena de rodar contra o backend real e sem os
// assets de produção.
const APP_PORT = Number(process.env.E2E_APP_PORT ?? 3100);
const MOCK_PORT = Number(process.env.MOCK_SERVER_PORT ?? 4110);
const APP_URL = `http://127.0.0.1:${APP_PORT}`;
const MOCK_URL = `http://127.0.0.1:${MOCK_PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"]],
  use: {
    baseURL: APP_URL,
    headless: true,
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: `MOCK_SERVER_PORT=${MOCK_PORT} npm run test:e2e:mock`,
      url: `${MOCK_URL}/health`,
      reuseExistingServer: false,
      timeout: 120000,
    },
    {
      command: `BACKEND_URL=${MOCK_URL} SESSION_SECRET=test-session-secret NODE_ENV=test next start -p ${APP_PORT}`,
      url: `${APP_URL}/login`,
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
