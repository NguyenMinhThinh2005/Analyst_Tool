import { expect, test } from "@playwright/test";

test("renders the Phase 0 foundation", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Channel Profit Analyst" }),
  ).toBeVisible();
  await expect(page.getByText("Phase 0 · Foundation")).toBeVisible();
});

test("health endpoint reports phase zero", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  await expect(response.json()).resolves.toMatchObject({
    status: "ok",
    phase: 0,
  });
});
