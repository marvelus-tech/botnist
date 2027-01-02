/**
 * Demo 5 invoice match — Playwright @ 1440 and 390
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-invoice-match";
const ARTIFACT_DIR = "/opt/cursor/artifacts";

if (!BASE_URL) {
  console.error("Set BASE_URL");
  process.exit(1);
}

const { chromium } = await import("playwright");
const { clickDemoMenuItem, pickDemoScenario } = await import("./qa-demo-menu.mjs");

function withShare(p) {
  const url = `${BASE_URL}${p}`;
  if (!VERCEL_SHARE) return url;
  return `${url}${url.includes("?") ? "&" : "?"}_vercel_share=${VERCEL_SHARE}`;
}

async function signIn(page) {
  await page.goto(withShare("/login"), { waitUntil: "networkidle" });
  const enter = page.getByRole("button", { name: "Enter demo" });
  const enabled = await enter.isEnabled().catch(() => false);
  if (enabled) {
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

async function assertNoHorizontalOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - doc.clientWidth;
    return { ok: overflow <= 2, reason: overflow > 2 ? `overflow ${overflow}px` : "ok" };
  });
}

async function resetInvoice(page) {
  await page.evaluate(async () => {
    await fetch("/api/invoice-match-demo/reset", { method: "POST" });
    sessionStorage.removeItem("mockprod-invoice-match-demo-v1");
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

  async function snapCorrectionDraft(page, name) {
    const draft = page.getByTestId("correction-email-draft");
    await draft.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await draft.screenshot({ path: path.join(ARTIFACT_DIR, name) });
  }

  await signIn(page);
  await enterRoute(page, "/invoice-match");
  await resetInvoice(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("invoice-match-page").waitFor({ timeout: 60_000 });

  const inbox = await page.getByTestId("invoice-inbox").isVisible();
  await snap("invoice-demo5-landing-1440.png");
  await snap("invoice-demo5-inbox-1440.png");
  const ov1440 = await assertNoHorizontalOverflow(page);
  await record("inbox-1440", "Inbox with pairs", inbox && ov1440.ok, ov1440.ok ? "ok" : ov1440.reason);

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("invoice-match-page").waitFor();
  const ov1024 = await assertNoHorizontalOverflow(page);
  await record("layout-1024", "No horizontal overflow", ov1024.ok, ov1024.reason);
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.getByTestId("pair-card-pair-b").click();
  await page.getByTestId("invoice-comparison").waitFor();
  const b390 = await page.getByTestId("line-comparison-table").getByTestId("line-row-GL-UP-16").innerText();
  await snap("invoice-demo5-pair-b-1440.png");
  await record(
    "pair-b-overcharge",
    "$390 upright line",
    /\+?\$390|390\.00|312|273/i.test(b390) && /Overcharge/i.test(b390),
    b390.slice(0, 80),
  );

  await page.getByTestId("pair-card-pair-c").click();
  await page.getByTestId("quote-revision").waitFor();
  const cBanner = await page.getByTestId("invoice-match-banner").innerText();
  const cText = await page.getByTestId("invoice-comparison").innerText();
  await snap("invoice-demo5-pair-c-1440.png");
  await record(
    "pair-c-exception",
    "Rev 2 + Tessaro banner",
    /Checked against Rev 2/i.test(cText) && /under/i.test(cBanner) && /Not on quote/i.test(cText),
    cBanner.slice(0, 60),
  );

  await page.getByTestId("action-request-correction").click();
  await page.getByTestId("correction-email-draft").waitFor();
  const draftText = await page.getByTestId("correction-email-draft").innerText();
  const draftHasEdit = await page.getByTestId("edit-correction-email").isVisible();
  await snapCorrectionDraft(page, "invoice-demo5-correction-draft-1440.png");
  await record(
    "correction-draft",
    "Draft email To/Subject/body + Edit",
    /To:\s*ap@tessaro-precision\.example/i.test(draftText) &&
      /Subject:/i.test(draftText) &&
      /Hello Tessaro accounts team/i.test(draftText) &&
      /TS-PUMP-1/i.test(draftText) &&
      /TS-VISE-6/i.test(draftText) &&
      /Purchasing, Oakmere Industrial/i.test(draftText) &&
      draftHasEdit,
    draftText.slice(0, 100),
  );
  await page.getByTestId("approve-correction-email").click();
  await page.getByTestId("invoice-outbox").waitFor();
  const pairCStatus = await page.getByTestId("pair-card-pair-c").innerText();
  await snap("invoice-demo5-outbox-1440.png");
  const outbox = await page.getByTestId("invoice-outbox").innerText();
  await record(
    "correction-outbox",
    "Outbox + waiting status",
    /Correction requested: INV-TP-7712 vs PO-2219/i.test(outbox) &&
      /TS-PUMP-1/i.test(outbox) &&
      /ap@tessaro-precision\.example/i.test(outbox) &&
      /Waiting on corrected invoice/i.test(pairCStatus),
    pairCStatus.slice(0, 80),
  );

  const hold = await page.getByTestId("erp-payment-bar").innerText();
  const exportDisabled = await page.getByTestId("invoice-export-erp").isDisabled();
  await snap("invoice-demo5-payment-hold-1440.png");
  await record("payment-hold", "Hold + disabled export", /hold/i.test(hold) && exportDisabled, hold.slice(0, 50));

  await pickDemoScenario(page, "invoice-presenter-toggle", "erp-timeout");
  const erpCopyTimeout = await page.getByTestId("erp-export-copy").innerText();
  const exportEnabledTimeout = !(await page.getByTestId("invoice-export-erp").isDisabled());
  await record(
    "erp-timeout-setup",
    "Partial export while B/C open",
    /1 cleared invoice/i.test(erpCopyTimeout) && exportEnabledTimeout,
    erpCopyTimeout.slice(0, 60),
  );
  await page.getByTestId("invoice-export-erp").click();
  await page.getByTestId("invoice-erp-retry").waitFor();
  await snap("invoice-demo5-erp-timeout-1440.png");
  await record("erp-timeout", "Retry shown", await page.getByTestId("invoice-erp-retry").isVisible(), "ok");

  await resetInvoice(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("invoice-match-tabs").getByRole("button", { name: "Audit last 3 months" }).click();
  await page.getByTestId("invoice-audit-view").waitFor();
  await snap("invoice-demo5-audit-1440.png");
  const audit = await page.getByTestId("invoice-audit-view").innerText();
  const auditRows = await page.locator('[data-testid="invoice-audit-view"] tbody tr').count();
  await record(
    "audit-view",
    "~40 rows, Tessaro under, filters",
    /Fully matched/i.test(audit) &&
      /Overcharges recovered/i.test(audit) &&
      /505\.00 under/i.test(audit) &&
      /603\.00/.test(audit) &&
      /needs pairing/i.test(audit) &&
      auditRows === 40 &&
      (await page.getByTestId("audit-filter-month").isVisible()),
    `${auditRows} rows`,
  );

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile);
  await enterRoute(mobile, "/invoice-match");
  await mobile.getByTestId("invoice-match-page").waitFor();
  const ov390 = await assertNoHorizontalOverflow(mobile);
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "invoice-demo5-inbox-390.png") });
  await mobile.getByTestId("pair-card-pair-c").click();
  await mobile.getByTestId("action-request-correction").click();
  await mobile.getByTestId("correction-email-draft").waitFor();
  await snapCorrectionDraft(mobile, "invoice-demo5-correction-draft-390.png");
  await mobile.getByTestId("pair-card-pair-b").click();
  await mobile.getByTestId("line-comparison-cards").waitFor();
  await mobile.screenshot({ path: path.join(ARTIFACT_DIR, "invoice-demo5-pair-b-390.png") });
  step += 1;
  await mobile.screenshot({ path: path.join(OUT_DIR, `${String(step).padStart(2, "0")}-mobile-390.png`) });
  const mobileCards = await mobile.getByTestId("line-comparison-cards").isVisible();
  results.push({
    step,
    name: "mobile-390",
    expected: "Mobile line cards, no overflow",
    actual: ov390.ok && mobileCards ? "ok" : ov390.reason,
    status: ov390.ok && mobileCards ? "PASS" : "FAIL",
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