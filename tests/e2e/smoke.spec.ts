import { expect, test } from "@playwright/test";

test("root redirects to Tamil by default", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/ta$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("language toggle switches to English and is remembered", async ({ page }) => {
  await page.goto("/ta");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});
