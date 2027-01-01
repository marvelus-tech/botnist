/**
 * Demo 2 vendor follow-ups — Playwright walkthrough @ 1440×900.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-vendor";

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

  async function enterDemo() {
    await page.goto(withShare("/vendor-follow-ups"), { waitUntil: "networkidle" });
    if (page.url().includes("/login")) {
      await page.getByRole("button", { name: "Enter demo" }).click();
      await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
      await page.goto(withShare("/vendor-follow-ups"), { waitUntil: "networkidle" });
    }
  }

  await enterDemo();
  await record(
    "A-vendor-landing",
    "Vendor orders header and list",
    await page.getByRole("heading", { name: "Vendor orders" }).isVisible(),
    page.url(),
  );

  const headerText = await page.locator(".vendor-demo-shell header").innerText();
  await record(
    "A-summary-pills",
    "Thu Jan 7 subline plus 2 confirmed and 1 quiet pills",
    /Thu, Jan 7/.test(headerText) &&
      /2 confirmed/.test(headerText) &&
      /1 quiet/.test(headerText),
    headerText.slice(0, 120),
  );

  await record(
    "A-whitlow-confirmed",
    "PO-45206 shows ship confirmation quote",
    /PO-45206/.test(await page.getByTestId("vendor-row-PO-45206").innerText()) &&
      /Tuesday, Jan 12/.test(await page.getByTestId("vendor-row-PO-45206").innerText()),
    "row-45206",
  );

  await page.getByTestId("vendor-row-PO-45208").click();
  const followUp = await page.getByTestId("vendor-follow-up-panel").isVisible();
  const followBody = followUp
    ? await page.getByTestId("vendor-follow-up-body").innerText()
    : "";
  await record(
    "F-quiet-follow-up",
    "Quiet order shows follow-up with PO-45208 highlights",
    followUp && /PO-45208/.test(followBody) && /Mon, Jan 11/.test(followBody),
    followBody.slice(0, 100),
  );

  await page.getByTestId("vendor-follow-up-approve").click();
  const undo = await page.getByTestId("vendor-follow-up-undo").isVisible();
  await record(
    "F-follow-up-sent",
    "Approve shows undo window",
    undo,
    String(undo),
  );

  await page.getByTestId("vendor-reset-demo").click();
  await page.waitForResponse((r) => r.url().includes("/api/vendor-demo/reset") && r.ok());
  await page.waitForTimeout(500);

  await page.getByRole("button", { name: /Presentation/i }).click();
  await page.getByTestId("vendor-presenter-launcher").waitFor({ state: "visible" });

  async function runScenario(buttonName, testId, assertFn) {
    await page.getByRole("button", { name: buttonName }).click();
    await page.waitForTimeout(400);
    if (testId) await page.getByTestId(testId).click().catch(() => {});
    return assertFn();
  }

  await page.getByRole("button", { name: "Wrong PO match" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const banner = await page.getByTestId("vendor-issue-banner").innerText();
  await record(
    "F-wrong-po",
    "Wrong PO match banner",
    /wrong PO/i.test(banner),
    banner.slice(0, 80),
  );
  await page.getByRole("button", { name: /Re-link/i }).click();

  await page.getByRole("button", { name: "Date past job" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const banner2 = await page.getByTestId("vendor-issue-banner").innerText();
  await record(
    "F-date-past-job",
    "Date threatens job banner",
    /threatens/i.test(banner2),
    banner2.slice(0, 80),
  );
  await page.getByRole("button", { name: /Accept and write ERP/i }).click();

  await page.getByRole("button", { name: "Partial quantity" }).click();
  await page.getByTestId("vendor-row-PO-45209").click();
  const partBanner = await page.getByTestId("vendor-issue-banner").innerText();
  await record(
    "F-partial-qty",
    "Partial quantity banner",
    /Partial quantity/i.test(partBanner),
    partBanner.slice(0, 80),
  );

  await page.getByRole("button", { name: "Bounced email" }).click();
  await page.getByTestId("vendor-row-PO-45208").click();
  const bounce = await page.getByTestId("vendor-issue-banner").innerText();
  await record(
    "F-bounced",
    "Bounced email banner",
    /bounced/i.test(bounce),
    bounce.slice(0, 80),
  );

  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const erpFail = await page.getByTestId("vendor-erp-preview").innerText();
  await record(
    "F-erp-timeout",
    "ERP failure preview",
    /timed out/i.test(erpFail),
    erpFail.slice(0, 80),
  );
  await page.getByTestId("vendor-erp-retry").click();

  await page.getByRole("button", { name: "Batch PO queue" }).click();
  const batch = await page.getByTestId("vendor-batch-queue").innerText();
  await record(
    "F-batch-queue",
    "Batch queue shows exception attachment",
    /Attachment shows Calder letterhead/.test(batch),
    batch.slice(0, 100),
  );
  await page.getByTestId("vendor-batch-approve-clean").click();

  await page.goto(withShare("/demos"), { waitUntil: "networkidle" });
  const demo2Live = await page.getByRole("link", { name: "Open demo" }).nth(1).isVisible();
  await record(
    "A-demos-index",
    "Demo 2 live on /demos",
    demo2Live,
    String(demo2Live),
  );

  await browser.close();

  const fails = results.filter((r) => r.status === "FAIL");
  const md = `# Vendor demo 2 — QA Report\n\nPreview: ${BASE_URL}\n\n- Steps: ${results.length}\n- PASS: ${results.length - fails.length}\n- FAIL: ${fails.length}\n\n${results
    .map(
      (r) =>
        `| ${r.step} | ${r.name} | ${r.status} | ${r.expected} | ${String(r.actual).slice(0, 60)} |`,
    )
    .join("\n")}\n`;
  await writeFile(path.join(OUT_DIR, "qa-results.json"), JSON.stringify(results, null, 2));
  const repoReport = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    "..",
    "qa",
    "QA-REPORT.md",
  );
  await mkdir(path.dirname(repoReport), { recursive: true });
  await writeFile(repoReport, md);
  await writeFile(path.join(OUT_DIR, "QA-REPORT.md"), md);

  console.log(`Vendor QA: ${results.length} steps, ${fails.length} FAIL`);
  process.exit(fails.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});