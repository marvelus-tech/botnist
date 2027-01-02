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

async function searchKessler(page) {
  await page.getByTestId("platform-tab-search").click();
  await page.getByTestId("platform-search-view").waitFor();
  await page.getByTestId("platform-global-search-input").fill("Kessler");
  await page.getByRole("button", { name: "Search" }).click();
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

  await page.goto(withShare("/"), { waitUntil: "domcontentloaded" });
  await page.goto(withShare("/login"), { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Enter demo" }).waitFor({ timeout: 60_000 });
  await snap("platform-demo-login-1440.png");

  await signIn(page);
  await enterRoute(page, "/workspace");
  await resetPlatform(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("platform-demo-page").waitFor({ timeout: 60_000 });

  const toolbarUploads = await page.getByText(/Uploads \d/i).count();
  const greet = await page.getByTestId("platform-greeting").innerText();
  const highlights = await page.getByTestId("task-tile-po-review").innerText();
  await snap("platform-demo6-home-dana-1440.png");
  await record(
    "home-dana-1440",
    "Dana home without global demo toolbar",
    toolbarUploads === 0 && /Good morning, Dana/i.test(greet) && /MWF-7721/i.test(highlights),
    { greet, toolbarUploads, highlights },
  );

  await searchKessler(page);
  const jobHit = await page.getByTestId("search-hit-kessler-job").isVisible();
  const freightHit = await page.getByTestId("search-hit-kessler-freight").isVisible();
  const invHit = await page.getByTestId("search-hit-kessler-inv").count();
  const claimHit = await page.getByTestId("search-hit-kessler-claim").count();
  await snap("platform-demo6-search-kessler-dana-1440.png");
  await record(
    "search-dana-kessler",
    "Kessler customer/job/QC/freight SO-10492",
    jobHit && freightHit && invHit === 0 && claimHit === 0,
    `job=${jobHit} freight=${freightHit} inv=${invHit}`,
  );

  await page.getByTestId("platform-role-trigger").click();
  await page.getByTestId("role-luis_shop").click();
  await page.getByTestId("platform-tab-home").click();
  await page.getByTestId("platform-home").waitFor();
  const luisGreet = await page.getByTestId("platform-greeting").innerText();
  const qcTile = await page.getByTestId("task-tile-qc-due").isVisible();
  const invTile = await page.getByTestId("task-tile-invoice-checks").count();
  await snap("platform-demo6-home-luis-1440.png");
  await record("home-luis-1440", "Shop floor QC home", /Luis/i.test(luisGreet) && qcTile && invTile === 0, luisGreet);

  await searchKessler(page);
  const invSearch = await page.getByTestId("search-hit-kessler-inv").count();
  await snap("platform-demo6-search-kessler-luis-1440.png");
  await record("search-luis-kessler", "No invoice in shop search", invSearch === 0, String(invSearch));

  await page.getByTestId("platform-global-search-input").fill("invoice");
  await page.getByRole("button", { name: "Search" }).click();
  const deniedInv = await page.getByTestId("platform-invoice-access-denied").isVisible();
  await record("search-luis-invoice-denied", "Invoice access message", deniedInv, deniedInv ? "ok" : "missing");

  await page.getByTestId("platform-tab-consolidation").click();
  const denied = await page.getByTestId("platform-permission-denied").isVisible();
  await record("role-shop-consolidation", "Permission denied consolidation", denied, denied ? "denied" : "fail");

  await page.getByTestId("platform-role-trigger").click();
  await page.getByTestId("role-dana_purchasing").click();
  await page.getByTestId("platform-tab-systems").click();
  await page.getByTestId("sync-status-photos").waitFor();
  const failed = await page.getByTestId("sync-status-photos").innerText();
  await snap("platform-demo6-systems-1440.png");
  await record("systems-failed", "Photo sync failed", /Failed/i.test(failed), failed);

  await page.getByTestId("sync-retry-photos").click();
  await page.getByTestId("sync-status-photos").waitFor();
  const retried = await page.getByTestId("sync-status-photos").innerText();

  await page.getByTestId("platform-tab-consolidation").click();
  await page.getByTestId("platform-consolidation").waitFor();
  const payback = await page.getByTestId("payback-summary").innerText();
  const beforeTotal = await page.getByTestId("licence-total-before").innerText();
  const afterTotal = await page.getByTestId("licence-total-after").innerText();
  await snap("platform-demo6-consolidation-1440.png");
  await record(
    "consolidation",
    "Payback matches table totals ($4,730 → $2,400)",
    /Upfront build/i.test(payback) &&
      /Licences before.*4,730/i.test(payback) &&
      /2,330/i.test(payback) &&
      /12 months/i.test(payback) &&
      beforeTotal.includes("4,730") &&
      afterTotal.includes("2,400"),
    { payback: payback.slice(0, 200), beforeTotal, afterTotal },
  );

  await page.getByTestId("platform-tab-checklist").click();
  await page.getByTestId("platform-checklist").waitFor();
  await snap("platform-demo6-checklist-1440.png");
  await record("checklist", "Team clicks panel", true, "ok");

  await page.getByTestId("platform-tab-approvals").click();
  await page.getByTestId("platform-approvals").waitFor();
  const audit = await page.getByTestId("platform-approvals").innerText();
  const rowOrder = await page.getByTestId("approval-row-a6").boundingBox();
  const rowLate = await page.getByTestId("approval-row-a5").boundingBox();
  const chronoOk = rowOrder && rowLate ? rowOrder.y < rowLate.y : false;
  await snap("platform-demo6-approvals-1440.png");
  await record(
    "approvals",
    "Audit trail MWF-7721 + chronological",
    /MWF-7721/i.test(audit) && /Tessaro/i.test(audit) && chronoOk,
    chronoOk ? "chrono ok" : "order fail",
  );

  await record("systems-retry", "Retry sync recovered photos", /Synced/i.test(retried), retried);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile);
  await enterRoute(mobile, "/workspace");
  await resetPlatform(mobile);
  await mobile.reload({ waitUntil: "networkidle" });
  await mobile.getByTestId("platform-demo-page").waitFor();
  await mobile.getByTestId("platform-home").waitFor();
  const lockupVisible = await mobile.getByTestId("mobile-brand-lockup").locator(".brand-lockup").isVisible();
  const mainBox = await mobile.getByTestId("app-main-content").boundingBox();
  const mainWideEnough = mainBox ? mainBox.width >= 340 : false;
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "platform-demo6-home-390.png") });
  step += 1;
  results.push({
    step,
    name: "mobile-390-layout",
    expected: "Brand lockup visible and main content >= 340px wide",
    actual: `lockup=${lockupVisible} mainWidth=${mainBox?.width ?? 0}`,
    status: lockupVisible && mainWideEnough ? "PASS" : "FAIL",
    file: "platform-demo6-home-390.png",
  });

  await mobile.getByTestId("platform-role-trigger").click();
  await mobile.getByTestId("role-luis_shop").click();
  await mobile.getByTestId("platform-tab-home").click();
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "platform-demo6-home-luis-390.png") });

  const avatar = await mobile.getByTestId("header-avatar-toggle").boundingBox();
  const headerOk = avatar ? avatar.x + avatar.width <= 390 : false;
  step += 1;
  await mobile.screenshot({ path: path.join(OUT_DIR, `${String(step).padStart(2, "0")}-mobile-header-390.png`) });
  results.push({
    step,
    name: "mobile-390-header",
    expected: "Avatar visible at 390",
    actual: headerOk ? "ok" : "clipped",
    status: headerOk ? "PASS" : "FAIL",
    file: `${String(step).padStart(2, "0")}-mobile-header-390.png`,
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