/**
 * Hero screenshots for demos 1–5 after visual polish (1440)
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

const HEROES = [
  { file: "demo1-pipeline-hero-1440.png", path: "/", wait: '[data-testid="reference-pipeline"]' },
  { file: "demo2-vendor-hero-1440.png", path: "/vendor-follow-ups", wait: '[data-testid="vendor-orders-shell"]' },
  { file: "demo3-shipping-hero-1440.png", path: "/shipping-quotes", wait: '[data-testid="shipping-quotes-page"]' },
  { file: "demo4-qc-hero-1440.png", path: "/qc-photos", wait: '[data-testid="qc-photos-page"]' },
  { file: "demo5-invoice-hero-1440.png", path: "/invoice-match", wait: '[data-testid="invoice-match-page"]' },
];

async function main() {
  await mkdir(ARTIFACT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(page);

  for (const h of HEROES) {
    await page.goto(withShare(h.path), { waitUntil: "networkidle" });
    await page.locator(h.wait).first().waitFor({ timeout: 90_000 }).catch(() => {});
    await page.screenshot({ path: path.join(ARTIFACT_DIR, h.file) });
    console.log("saved", h.file);
  }

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});