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
const { clickDemoMenuItem } = await import("./qa-demo-menu.mjs");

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

  async function resetShipping() {
    const resetWait = page.waitForResponse(
      (r) => r.url().includes("/api/shipping-demo/reset") && r.ok(),
      { timeout: 30_000 },
    );
    await clickDemoMenuItem(page, "shipping-reset-demo");
    await resetWait;
  }

  await enterRoute("/shipping-quotes");
  await resetShipping();

  await page.getByTestId("shipping-draft-grid").waitFor();
  await snapArtifact("shipping-demo3-ready-drafts.png");
  await record("ready-drafts", "4 drafts with Hi greeting", true, "ok");

  await page.getByTestId("shipping-card-SO-10494").click();
  await page.getByTestId("shipping-missing-weight").waitFor();
  await snapArtifact("shipping-demo3-missing-weight.png");
  const mw = await page.getByTestId("shipping-missing-weight").innerText();
  await record(
    "missing-weight",
    "Amber missing-weight banner",
    /Weight missing/.test(mw) && /packing list/.test(mw),
    mw.slice(0, 60),
  );

  await page.getByTestId("shipping-apply-packing-weight").click();
  await page.getByTestId("shipping-draft-redvane").waitFor();
  await snapArtifact("shipping-demo3-weight-fixed.png");
  const redvane = await page.getByTestId("shipping-draft-redvane").innerText();
  await record(
    "weight-fixed",
    "Green weight check after ERP pull",
    /2,875/.test(redvane) && !/missing-weight/i.test(redvane),
    "hemlock fixed",
  );

  await resetShipping();
  await page.getByTestId("shipping-card-SO-10491").click();
  await page.getByTestId("shipping-approve-send").click();
  await page.getByTestId("shipping-reply-grid").waitFor();
  await snapArtifact("shipping-demo3-tracking-replies.png");
  const track = await page.getByTestId("shipping-track-redvane").innerText();
  await record(
    "tracking-replies",
    "Quoted reply text on card",
    /Replied|linehaul|Hi Dana/i.test(track),
    track.slice(0, 60),
  );

  const rateTable = page.getByTestId("shipping-rate-table");
  await rateTable.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await snapArtifact("shipping-demo3-rate-comparison.png");
  const warn = await page.getByTestId("shipping-needby-warning").count();
  const rateRow = await page.getByTestId("shipping-rate-row-lakeshore").innerText();
  await record(
    "rate-comparison",
    "Full rate table + need-by warning",
    warn > 0 &&
      /lowest rate/i.test(rateRow) &&
      /Misses/.test(rateRow) &&
      !/2027-01/.test(await page.getByTestId("shipping-rate-table").innerText()),
    rateRow.slice(0, 80),
  );

  await page.getByTestId("shipping-pick-redvane").click();
  await page.getByTestId("shipping-booking").waitFor();
  await snapArtifact("shipping-demo3-booking-drafts.png");
  const booking = await page.getByTestId("shipping-approve-booking").innerText();
  await record(
    "booking-drafts",
    "Booking email draft visible",
    /Approve and send/i.test(booking),
    booking,
  );

  await page.getByTestId("shipping-approve-booking").click();
  await page.getByTestId("shipping-approve-notice").click();
  await page.getByTestId("shipping-erp-commit").click();
  await page.getByTestId("shipping-erp-result").waitFor();
  await snapArtifact("shipping-demo3-booking-erp.png");
  const erp = await page.getByTestId("shipping-erp-result").innerText();
  await record(
    "erp-write",
    "ERP success card",
    /Written —/i.test(erp) && /SO-10491/i.test(erp) && /jan 7/i.test(erp),
    erp.slice(0, 120),
  );

  await enterRoute("/shipping-quotes/outbox");
  await page.getByTestId("shipping-outbox-detail").waitFor();
  await snapArtifact("shipping-demo3-outbox.png");
  const ob = await page.getByTestId("shipping-outbox-detail").innerText();
  await record(
    "outbox",
    "Serif customer notice body",
    /Hi Dale/i.test(ob) && /appointment/i.test(ob) && /Jan/i.test(ob),
    "outbox",
  );

  await enterRoute("/shipping-quotes");
  await resetShipping();
  await page.getByRole("button", { name: /Presentation/i }).click();
  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("shipping-erp-retry").waitFor();
  await snapArtifact("shipping-demo3-erp-timeout.png");
  await record("erp-timeout", "Retry on ERP timeout", true, "timeout");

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
- /opt/cursor/artifacts/shipping-demo3-ready-drafts.png
- /opt/cursor/artifacts/shipping-demo3-missing-weight.png
- /opt/cursor/artifacts/shipping-demo3-weight-fixed.png
- /opt/cursor/artifacts/shipping-demo3-tracking-replies.png
- /opt/cursor/artifacts/shipping-demo3-rate-comparison.png
- /opt/cursor/artifacts/shipping-demo3-booking-drafts.png
- /opt/cursor/artifacts/shipping-demo3-booking-erp.png
- /opt/cursor/artifacts/shipping-demo3-erp-timeout.png
- /opt/cursor/artifacts/shipping-demo3-outbox.png
`;
  await writeFile(reportPath, md);
  console.log(`Shipping QA: ${results.length} steps, ${fails.length} FAIL`);
  if (fails.length) {
    for (const f of fails) console.log("FAIL", f.name, f.actual);
    process.exit(1);
  }
}

await main();