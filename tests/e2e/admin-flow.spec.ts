import { expect, test, type Page } from "@playwright/test";

// Needs a running local Supabase with the demo seed. Enable with E2E_SUPABASE=1.
test.skip(!process.env.E2E_SUPABASE, "requires local Supabase");
test.describe.configure({ mode: "serial" });

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin");
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible({ timeout: 15_000 });
}

test("signed-out visitors can't reach the panel or the export", async ({ page }) => {
  await page.goto("/admin");
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/\/admin\/login/);
  const res = await page.request.get("/admin/export");
  expect(res.status()).toBe(401);
});

test("super admin updates a ticket and the citizen sees only the public note", async ({ page }) => {
  await signIn(page, "admin@demo.local", "demo-admin-password");
  await page.getByPlaceholder("Ticket, mobile or title").fill("KLT-");
  await page.getByRole("button", { name: "Filter" }).click();
  const link = page.locator("tbody a", { hasText: /KLT-\d{4}-000008/ });
  const ticketNo = (await link.textContent())!.trim();
  await link.click();
  await expect(page.getByRole("heading", { name: /Ration shop/ })).toBeVisible();

  // phone is masked until revealed (and the reveal is logged)
  await expect(page.getByText("+91 ••••• •••••")).toBeVisible();
  const call = page.getByRole("link", { name: "Call" });
  await expect(async () => {
    // the button may be clicked before hydration in dev; retry until the number appears
    if (await page.getByRole("button", { name: "Reveal (logged)" }).isVisible())
      await page.getByRole("button", { name: "Reveal (logged)" }).click();
    await expect(call).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15_000 });
  await expect(call).toHaveAttribute("href", /^tel:\+91\d{10}$/);
  const mobile = (await call.getAttribute("href"))!.slice(-10);

  await page.getByLabel("Status").selectOption("in_progress");
  await page.getByLabel("Public note in Tamil (required)").fill("ரேஷன் கடை அதிகாரியிடம் பேசினோம்.");
  await page
    .getByLabel("Public note in English (optional)")
    .fill("We spoke to the ration shop officer.");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByText("Status updated.")).toBeVisible();

  await page.getByLabel("Note", { exact: true }).fill("Officer mobile noted in register");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText("Internal note added.")).toBeVisible();

  await page.getByLabel("Assign to").selectOption({ label: "Demo Volunteer (volunteer)" });
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(page.getByText("Assigned.")).toBeVisible();

  await page.goto("/admin/audit");

  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("cell", { name: "reveal_phone" }).first()).toBeVisible();

  // Citizen view (ticket + mobile) shows the public note, never the internal one.
  await page.goto("/en/track");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Ticket number").fill(ticketNo);
  await page.getByLabel("Mobile number", { exact: true }).fill(mobile);
  await page.getByRole("button", { name: "Show status" }).click();
  await expect(page.getByText("We spoke to the ration shop officer.").first()).toBeVisible();
  await expect(page.getByText("Officer mobile noted in register")).toHaveCount(0);
});

test("coordinator sees only their areas and no admin-only pages", async ({ page }) => {
  await signIn(page, "coordinator@demo.local", "demo-coordinator-password");
  await expect(page.getByText("Tickets in your areas.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Staff" })).toHaveCount(0);
  await page.goto("/admin/staff");
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/error=forbidden/);
});
