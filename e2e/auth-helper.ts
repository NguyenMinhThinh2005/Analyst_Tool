import { expect, type Page } from "@playwright/test";

/**
 * Dedicated test-only credentials for isolated Playwright E2E environment.
 * These are non-production, synthetic test credentials.
 */
export const TEST_AUTH = {
  username: "e2e-admin",
  password: "test-only-e2e-password-12345",
  sessionSecret: "test-only-e2e-session-secret-at-least-32-chars-long",
};

/**
 * Perform a full login flow in the browser session.
 */
export async function loginAsAdmin(page: Page) {
  await page.goto("/login");
  await page.fill('input[name="username"]', TEST_AUTH.username);
  await page.fill('input[name="password"]', TEST_AUTH.password);
  await page.click('button[type="submit"]');
  await expect(page).not.toHaveURL(/\/login/);
}
