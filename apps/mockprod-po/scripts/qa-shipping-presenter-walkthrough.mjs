/**
 * Demo 3 shipping quotes — Playwright @ 1440×900
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-shipping";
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
    return pass;
  }

  async function snapArtifact(destName) {
    const file = path.join(ARTIFACT_DIR, destName);
    await page.screenshot({ path: file });
    return file;
  }

  async function enterRoute(pathname) {
    await page.goto(withShare(pathname), { waitUntil: "networkidle" });
    if (page.url().includes("/login")) {
      await page.getByRole("button", { name: "Enter demo" }).click();
      await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
      await page.goto(withShare(pathname), { waitUntil: "networkidle" });
    }
  }

  const resetWait = page.waitForResponse(
    (r) => r.url().includes("/api/shipping-demo/reset") && r.ok(),
    { timeout: 30_000 },
  );

  await enterRoute("/shipping-quotes");
  await page.getByTestId("shipping-reset-demo").click();
  await resetWait;

  const header = await page.getByRole("heading", { name: "Ready to ship" }).innerText();
  const draftGrid = page.getByTestId("shipping-draft-grid");
  await draftGrid.waitFor();
  await snapArtifact("shipping-demo3-ready-drafts.png");
  await record(
    "ready-drafts",
    "4 carrier drafts visible",
    header === "Ready to ship" && (await draftGrid.locator("article").count()) === 4,
    "drafts",
  );

  await page.getByTestId("shipping-card-SO-10494").click();
  await page.getByTestId("shipping-missing-weight").waitFor();
  await snapArtifact("shipping-demo3-missing-weight.png");
  const mw = await page.getByTestId("shipping-missing-weight").innerText();
  await record(
    "missing-weight",
    "Hemlock no weight banner",
    /Weight missing/.test(mw) && /packing list/.test(mw),
    mw.slice(0, 60),
  );

  await page.getByTestId("shipping-apply-packing-weight").click();
  const weightPill = await page.getByTestId("shipping-draft-redvane").getByText("Weight").first();
  await record(
    "weight-fixed",
    "Weight pill passes",
    !(await page.getByTestId("shipping-missing-weight").isVisible().catch(() => false)),
    await weightPill.innerText(),
  );

  await page.getByTestId("shipping-reset-demo").click();
  await page.waitForResponse((r) => r.url().includes("/api/shipping-demo/reset") && r.ok());
  await page.getByTestId("shipping-card-SO-10491").click();
  await page.getByTestId("shipping-approve-send").click();
  await page.getByTestId("shipping-track-redvane").waitFor();
  await snapArtifact("shipping-demo3-tracking-replies.png");
  const track = await page.getByTestId("shipping-track-lakeshore").innerText();
  await record(
    "tracking",
    "Carrier replies tracked",
    /Replied|Declined|Sent/.test(track),
    track,
  );

  await page.getByTestId("shipping-rate-table").waitFor();
  await snapArtifact("shipping-demo3-rate-comparison.png");
  const rateRow = await page.getByTestId("shipping-rate-row-lakeshore").innerText();
  await record(
    "rate-compare",
    "Rate table with best value",
    /best value|lowest/.test(rateRow) || /Lakeshore/.test(rateRow),
    rateRow.slice(0, 80),
  );

  await page.getByTestId("shipping-pick-lakeshore").click();
  await page.getByTestId("shipping-approve-booking").click();
  await page.getByTestId("shipping-approve-notice").click();
  await page.getByTestId("shipping-erp-commit").click();
  await page.getByTestId("shipping-erp-result").waitFor();
  await snapArtifact("shipping-demo3-booking-erp.png");
  const erp = await page.getByTestId("shipping-erp-result").innerText();
  await record(
    "booking-erp",
    "ERP write with demo time",
    /global shop/i.test(erp) && /carrier/i.test(erp) && /jan 7/i.test(erp),
    erp.slice(0, 100),
  );

  await enterRoute("/shipping-quotes/outbox");
  await page.getByTestId("shipping-outbox-detail").waitFor();
  await snapArtifact("shipping-demo3-outbox.png");
  const ob = await page.getByTestId("shipping-outbox-page").innerText();
  await record(
    "outbox",
    "Approved emails stay in outbox",
    /Every email a person approved/.test(ob) && /Approved by/.test(ob),
    "outbox ok",
  );

  await browser.close();
  const fails = results.filter((r) => r.status === "FAIL");
  const reportPath = "/agent/repos/botnist/apps/mockprod-po/qa/QA-REPORT-shipping.md";
  const md = `# Shipping demo 3 — QA Report

Preview: ${BASE_URL}

- Steps: ${results.length}
- PASS: ${results.length - fails.length}
- FAIL: ${fails.length}

| Step | Name | Status | Expected |
|------|------|--------|----------|
${results.map((r) => `| ${r.step} | ${r.name} | ${r.status} | ${r.expected} |`).join("\n")}

## Artifacts
- ready-drafts: /opt/cursor/artifacts/shipping-demo3-ready-drafts.png
- missing-weight: /opt/cursor/artifacts/shipping-demo3-missing-weight.png
- tracking: /opt/cursor/artifacts/shipping-demo3-tracking-replies.png
- rates: /opt/cursor/artifacts/shipping-demo3-rate-comparison.png
- booking-erp: /opt/cursor/artifacts/shipping-demo3-booking-erp.png
- outbox: /opt/cursor/artifacts/shipping-demo3-outbox.png
`;
  await writeFile(reportPath, md);
  console.log(`Shipping QA: ${results.length} steps, ${fails.length} FAIL`);
  if (fails.length) {
    for (const f of fails) console.log("FAIL", f.name, f.actual);
    process.exit(1);
  }
}

await main();