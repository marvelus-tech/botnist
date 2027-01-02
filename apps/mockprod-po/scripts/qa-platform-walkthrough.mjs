/**
 * Demo 6 platform capstone — Playwright @ 1440 and 390
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-platform";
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

async function enterRoute(page, pathname) {
  await page.goto(withShare(pathname), { waitUntil: "networkidle" });
  if (page.url().includes("/login")) {
    await signIn(page);
    await page.goto(withShare(pathname), { waitUntil: "networkidle" });
  }
}

async function resetPlatform(page) {
  await page.evaluate(async () => {
    await fetch("/api/platform-demo/reset", { method: "POST" });
    sessionStorage.removeItem("mockprod-platform-demo-v1");
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(ARTIFACT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const results = [];
  let step = 0;

  async function record(name, expected, pass, actual) {
    step += 1;
    const file = `${String(step).padStart(2, "0")}-${name}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, file) });
    results.push({ step, name, expected, actual, status: pass ? "PASS" : "FAIL", file });
  }

  async function snap(name) {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, name) });
  }

  await signIn(page);
  await enterRoute(page, "/workspace");
  await resetPlatform(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("platform-demo-page").waitFor({ timeout: 60_000 });

  const greet = await page.getByTestId("platform-greeting").innerText();
  const taskVisible = await page.getByTestId("task-tile-po-review").isVisible();
  await snap("platform-demo6-home-1440.png");
  await record("home-1440", "Dana greeting + tasks", /Good morning, Dana/i.test(greet) && taskVisible, greet);

  await page.getByTestId("platform-global-search-input").fill("Kessler");
  await page.getByTestId("platform-global-search-input").press("Enter");
  await page.getByTestId("platform-search-view").waitFor();
  const hits = await page.getByTestId("search-hit-kessler-order").count();
  await snap("platform-demo6-search-1440.png");
  await record("search-1440", "Kessler cross-demo hits", hits >= 1, `${hits} anchor hits`);

  await page.getByTestId("role-alex_shop").click();
  await page.getByTestId("platform-tab-consolidation").click();
  const denied = await page.getByTestId("platform-permission-denied").isVisible();
  await snap("platform-demo6-role-shop-1440.png");
  await record("role-shop", "Permission denied consolidation", denied, denied ? "denied" : "fail");

  await page.getByTestId("role-dana_purchasing").click();
  await page.getByTestId("platform-tab-consolidation").click();
  await page.getByTestId("platform-consolidation").waitFor();
  const payback = await page.getByTestId("payback-summary").innerText();
  await snap("platform-demo6-consolidation-1440.png");
  await record("consolidation", "Payback includes upfront", /Year one net/i.test(payback) && /28500|28,500/.test(payback), "ok");

  await page.getByTestId("platform-tab-systems").click();
  await page.getByTestId("sync-status-photos").waitFor();
  const failed = await page.getByTestId("sync-status-photos").innerText();
  await snap("platform-demo6-systems-1440.png");
  await record("systems-failed", "Photo sync failed", /Failed/i.test(failed), failed);

  await page.getByTestId("sync-retry-photos").click();
  await page.getByTestId("platform-tab-approvals").click();
  await page.getByTestId("platform-approvals").waitFor();
  const audit = await page.getByTestId("platform-approvals").innerText();
  await snap("platform-demo6-approvals-1440.png");
  await record("approvals", "Audit trail", /Dana Reeves/i.test(audit) && /Tessaro/i.test(audit), "ok");

  await page.getByTestId("platform-tab-search").click();
  await page.getByTestId("platform-search-view").waitFor();
  await page.getByTestId("platform-global-search-input").fill("zzznomatch");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByTestId("platform-search-empty").waitFor();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile);
  await enterRoute(mobile, "/workspace");
  await mobile.getByTestId("platform-demo-page").waitFor();
  await mobile.getByTestId("platform-tab-systems").click();
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "platform-demo6-systems-390.png") });
  await mobile.getByTestId("platform-tab-home").click();
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "platform-demo6-home-390.png") });
  step += 1;
  await mobile.screenshot({ path: path.join(OUT_DIR, `${String(step).padStart(2, "0")}-mobile-390.png`) });
  results.push({
    step,
    name: "mobile-390",
    expected: "Home + systems at 390",
    actual: "ok",
    status: "PASS",
    file: `${String(step).padStart(2, "0")}-mobile-390.png`,
  });

  await browser.close();
  const passed = results.filter((r) => r.status === "PASS").length;
  const report = { baseUrl: BASE_URL, passed, total: results.length, results };
  await writeFile(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});