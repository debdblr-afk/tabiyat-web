import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.SCREENSHOT_BASE_URL ?? "http://localhost:3000";
const OUT = "public/screenshots";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const desktopPage = await desktop.newPage();
await desktopPage.goto(BASE, { waitUntil: "networkidle" });
await desktopPage.screenshot({
  path: `${OUT}/01-landing-desktop.png`,
  fullPage: false,
});

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await mobile.newPage();
await page.goto(BASE, { waitUntil: "networkidle" });
await page.setViewportSize({ width: 390, height: 1550 });
await page.screenshot({
  path: `${OUT}/02-landing-mobile.png`,
  fullPage: false,
});

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/intake`, { waitUntil: "networkidle" });
await page.screenshot({
  path: `${OUT}/03-intake-symptom.png`,
  fullPage: true,
});

await page.getByRole("button", { name: "Stomach burning" }).click();
await page.getByRole("button", { name: "Continue" }).click();
await page.getByLabel("Area or neighbourhood").fill("Marathahalli");
await page.getByRole("button", { name: "See clinics" }).click();
await page.waitForSelector("article[data-clinic-id]", { timeout: 10_000 });
await page.waitForTimeout(300);
await page.screenshot({
  path: `${OUT}/04-intake-results.png`,
  fullPage: true,
});

await page.setViewportSize({ width: 390, height: 1200 });
await page.getByRole("button", { name: /^Book / }).first().click();
await page.waitForTimeout(400);
await page.screenshot({
  path: `${OUT}/05-booking-sheet.png`,
  fullPage: false,
});
await page.setViewportSize({ width: 390, height: 844 });

await page.goto(`${BASE}/intake?demo=emergency`, { waitUntil: "networkidle" });
await page.waitForSelector("text=This could be an emergency.", { timeout: 10_000 });
await page.waitForTimeout(300);
await page.screenshot({
  path: `${OUT}/06-emergency.png`,
  fullPage: false,
});

const consolePage = await desktop.newPage();
await consolePage.goto(`${BASE}/clinic`, { waitUntil: "networkidle" });
await consolePage.getByRole("button", { name: "Sign in" }).click();
await consolePage.waitForSelector("text=Inbox", { timeout: 10_000 });
await consolePage.waitForTimeout(400);
await consolePage.screenshot({
  path: `${OUT}/07-clinic-console.png`,
  fullPage: false,
});

const publicPage = await desktop.newPage();
await publicPage.goto(`${BASE}/c/sunrise-gastro-general`, {
  waitUntil: "networkidle",
});
await publicPage.waitForTimeout(2200);
await publicPage.screenshot({
  path: `${OUT}/08-public-clinic.png`,
  fullPage: true,
});

const og = await browser.newContext({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
const ogPage = await og.newPage();
await ogPage.goto(BASE, { waitUntil: "networkidle" });
await ogPage.screenshot({ path: "public/og.png", fullPage: false });

await browser.close();
console.log(`Screenshots written to ${OUT} and public/og.png`);
