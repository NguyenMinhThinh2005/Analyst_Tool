import { expect, test } from "@playwright/test";
import { loginAsAdmin, TEST_AUTH } from "./auth-helper";

test.describe("Phase 1 Mock Overview Dashboard & Authentication Flow", () => {
  test("1. redirects anonymous visitor from /overview to /login", async ({
    page,
  }) => {
    await page.goto("/overview");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { name: "Internal access" }),
    ).toBeVisible();
  });

  test("2. rejects invalid credentials with error message", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.fill('input[name="username"]', TEST_AUTH.username);
    await page.fill('input[name="password"]', "wrong-password-value");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/login\?error=1/);
    await expect(
      page.getByText("Invalid credentials or auth configuration."),
    ).toBeVisible();
  });

  test("3. logs in with valid credentials and accesses /overview", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    await page.goto("/overview");
    await expect(page).toHaveURL(/\/overview/);

    // Title and Phase
    await expect(
      page.getByRole("heading", { name: "Channel Profit Analyst" }),
    ).toBeVisible();
    await expect(page.getByText("Phase 1 · Mock Data")).toBeVisible();
    await expect(
      page.getByText("MOCK / UNVERIFIED", { exact: true }),
    ).toBeVisible();

    // Data health notice
    await expect(
      page.getByText(
        "This screen uses MOCK / UNVERIFIED fixtures. No platform API data has been connected.",
      ),
    ).toBeVisible();
  });

  test("4. displays all three platform cards with mock status", async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto("/overview");

    await expect(
      page.getByRole("heading", { name: "Platform Summary" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "YouTube" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Facebook" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "TikTok" })).toBeVisible();

    const notConnectedBadges = page.getByText("Not connected / Mock data");
    await expect(notConnectedBadges).toHaveCount(3);
  });

  test("5. preserves DNA metric value semantics in table", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/overview");

    // Positive available metric (e.g. 1250)
    await expect(page.getByText("1250")).toBeVisible();

    // Available zero metric MUST be displayed as '0' (never null or empty)
    await expect(page.getByText("0", { exact: true })).toBeVisible();

    // not_available status distinctly displayed
    await expect(page.getByText("Not available")).toBeVisible();

    // permission_denied status distinctly displayed
    await expect(page.getByText("Permission denied")).toBeVisible();
  });

  test("6. session persists across page reload", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/overview");
    await expect(page).toHaveURL(/\/overview/);

    // Reload the page
    await page.reload();
    await expect(page).toHaveURL(/\/overview/);
    await expect(
      page.getByRole("heading", { name: "Channel Profit Analyst" }),
    ).toBeVisible();
  });

  test("7. navigates between Home and Mock Overview", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/");
    await page.getByRole("link", { name: /Go to Mock Overview/i }).click();
    await expect(page).toHaveURL(/\/overview/);
    await expect(
      page.getByRole("heading", { name: "Channel Profit Analyst" }),
    ).toBeVisible();

    await page.getByRole("link", { name: /Foundation Home/i }).click();
    await expect(page).toHaveURL("/");
  });
});
