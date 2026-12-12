import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "",
  "/grievance",
  "/track",
  "/my",
  "/activities",
  "/kolathur",
  "/volunteer",
  "/transparency",
  "/contact",
  "/privacy",
];

for (const locale of ["ta", "en"]) {
  for (const path of PAGES) {
    test(`no serious accessibility issues: /${locale}${path}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}${path}`);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // Third-party map tiles and the Turnstile iframe are outside our control.
        .exclude(".leaflet-container")
        .exclude("iframe")
        .analyze();
      const serious = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(
        serious.map(
          (v) =>
            `${v.id}: ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 3)
              .join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}
