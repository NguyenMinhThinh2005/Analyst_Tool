import { defineConfig, devices } from "@playwright/test";
import { TEST_AUTH } from "./e2e/auth-helper";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:3001",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "next start -p 3001",
    url: "http://127.0.0.1:3001/api/health",
    reuseExistingServer: false,
    env: {
      ...process.env,
      APP_AUTH_MODE: "local",
      APP_ADMIN_USERNAME: TEST_AUTH.username,
      APP_ADMIN_PASSWORD: TEST_AUTH.password,
      APP_SESSION_SECRET: TEST_AUTH.sessionSecret,
    },
  },
});
