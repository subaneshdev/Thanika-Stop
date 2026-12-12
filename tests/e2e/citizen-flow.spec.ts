import { expect, test } from "@playwright/test";

// Needs a running local Supabase (pnpm db:start + seed). Enable with E2E_SUPABASE=1.
test.skip(!process.env.E2E_SUPABASE, "requires local Supabase");

test("submit a grievance, get a ticket, then track it", async ({ page }) => {
  await page.goto("/en/grievance?c=streetlights");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("radio", { name: /Streetlights/ })).toBeChecked();
  await page.getByLabel("Short title").fill("Streetlight off near the park");
  await page
    .getByLabel("Description")
    .fill("The streetlight at the corner has been off for a week.");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByRole("combobox").fill("Kola");
  await page.getByRole("option", { name: /Kolathur/ }).click();
  await page.getByLabel("Street", { exact: true }).fill("Test Street");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByLabel("Your name").fill("E2E Tester");
  await page.getByLabel("Mobile number", { exact: true }).fill("9000000777");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit grievance" }).click();

  const ticket = page.locator("text=/KLT-\\d{4}-\\d{6}/").first();
  await expect(ticket).toBeVisible({ timeout: 15_000 });
  const ticketNo = (await ticket.textContent())!.match(/KLT-\d{4}-\d{6}/)![0];

  await page.getByRole("link", { name: "Track now" }).click();
  await expect(page.getByLabel("Ticket number")).toHaveValue(ticketNo);
  await page.getByLabel("Mobile number", { exact: true }).fill("9000000777");
  await page.getByRole("button", { name: "Show status" }).click();
  await expect(page.getByText("Streetlight off near the park")).toBeVisible();
  await expect(page.getByText("Your grievance has been received.")).toBeVisible();

  await page.goto("/en/my");

  await page.waitForLoadState("networkidle");
  await expect(page.getByText(ticketNo)).toBeVisible();
});

test("tracking with the wrong mobile shows not found", async ({ page }) => {
  await page.goto("/en/track?t=KLT-2026-000004");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Mobile number", { exact: true }).fill("9000000999");
  await page.getByRole("button", { name: "Show status" }).click();
  await expect(page.getByText(/No ticket with this number/)).toBeVisible();
});
