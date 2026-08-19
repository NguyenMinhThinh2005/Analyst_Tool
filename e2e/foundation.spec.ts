import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./auth-helper";

test("redirects anonymous visitor from / to /login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("heading", { name: "Internal access" }),
  ).toBeVisible();
});

test("renders the Phase 0 foundation after login", async ({ page }) => {
  await loginAsAdmin(page);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Channel Profit Analyst" }),
  ).toBeVisible();
  await expect(page.getByText("Phase 0 · Foundation")).toBeVisible();
});

test("health endpoint reports phase one (public endpoint)", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  await expect(response.json()).resolves.toMatchObject({
    status: "ok",
    phase: 1,
  });
});
