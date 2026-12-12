/**
 * Takes the end-of-phase screenshots: every route × {390px, 1440px} × {ta, en}.
 * Usage: pnpm screenshots <phase-number> [route ...]   (app must be running on BASE_URL)
 * Output: docs/screenshots/phase-N/<route>-<locale>-<width>.png
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const [phase = "0", ...routeArgs] = process.argv.slice(2);
const routes = routeArgs.length ? routeArgs : [""];
const widths = [390, 1440];
const locales = ["ta", "en"];

async function main() {
  const outDir = path.join("docs", "screenshots", `phase-${phase}`);
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 900 },
      deviceScaleFactor: width < 600 ? 2 : 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    for (const locale of locales) {
      for (const route of routes) {
        const url = `${BASE_URL}/${locale}${route ? `/${route}` : ""}`;
        await page.goto(url, { waitUntil: "networkidle" });
        // Scroll through the page so lazy images load, then return to the top.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForLoadState("networkidle");
        const name = `${route.replaceAll("/", "_") || "home"}-${locale}-${width}.png`;
        await page.screenshot({ path: path.join(outDir, name), fullPage: true });
        console.log("saved", name);
      }
    }
    await context.close();
  }
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
