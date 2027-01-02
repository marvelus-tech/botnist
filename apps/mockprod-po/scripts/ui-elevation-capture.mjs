/**
 * UI elevation round 1 — reference screenshots for O
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const ARTIFACT_DIR = "/opt/cursor/artifacts";

if (!BASE_URL) {
  console.error("Set BASE_URL");
  process.exit(1);
}

const { chromium } = await import("playwright");

function withShare(p) {
  const url = `${BASE_URL}${p}`;
  if (!VERCEL_SHARE) return url;
  return `${url}${url.includes("?") ? "&" : "?"}_vercel_share=${VERCEL_SHARE}`;
}

async function signIn(page) {
  await page.goto(withShare("/login"), { waitUntil: "networkidle" });
  const enter = page.getByRole("button", { name: "Enter demo" });
  if (await enter.isEnabled().catch(() => false)) {
    await enter.click();
    await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
    return;
  }
  const res = await page.request.post(`${BASE_URL}/api/demo/sign-in`);
  if (!res.ok()) throw new Error(`Sign-in failed ${res.status}`);
  await page.goto(withShare("/"), { waitUntil: "networkidle" });
}

async function main() {
  await mkdir(ARTIFACT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(page);
  await page.goto(withShare("/workspace"), { waitUntil: "networkidle" });
  await page.getByTestId("platform-demo-page").waitFor({ timeout: 60_000 });

  await page.screenshot({ path: path.join(ARTIFACT_DIR, "ui1-home-1440.png") });
  console.log("saved ui1-home-1440.png");

  await page.getByTestId("platform-tab-consolidation").click();
  await page.getByTestId("platform-consolidation").waitFor({ timeout: 30_000 });
  await page.waitForFunction(() => document.body.dataset.platformView === "consolidation");
  await page.waitForFunction(() => {
    const start = document.querySelector('[data-testid="app-nav-secondary"] a[href="/workspace"]');
    return start && !start.classList.contains("ui-nav-item-active");
  });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "ui1-consolidation-1440.png") });
  console.log("saved ui1-consolidation-1440.png");

  await page.getByTestId("platform-tab-systems").click();
  await page.getByTestId("platform-systems").waitFor({ timeout: 30_000 });
  await page.waitForFunction(() => document.body.dataset.platformView === "systems");
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "ui1-systems-1440.png") });
  console.log("saved ui1-systems-1440.png");

  await page.goto(withShare("/invoice-match"), { waitUntil: "networkidle" });
  await page.getByTestId("invoice-match-page").waitFor({ timeout: 60_000 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "ui1-invoice-1440.png") });
  console.log("saved ui1-invoice-1440.png");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile);
  await mobile.goto(withShare("/workspace"), { waitUntil: "networkidle" });
  await mobile.getByTestId("platform-home").waitFor({ timeout: 60_000 });
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "ui1-home-390.png") });
  console.log("saved ui1-home-390.png");

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});