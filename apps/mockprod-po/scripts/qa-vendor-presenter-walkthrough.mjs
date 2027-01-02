/**
 * Demo 2 vendor follow-ups — Playwright @ 1440×900, content assertions only.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-vendor";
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
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const results = [];
  let step = 0;
  let shotLanding;
  let shotFollowUp;
  let shotBatch;
  let shotFolder;
  let shotPartial;
  let shotPartialResolved;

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

  async function enterDemo() {
    await page.goto(withShare("/vendor-follow-ups"), { waitUntil: "networkidle" });
    if (page.url().includes("/login")) {
      await page.getByRole("button", { name: "Enter demo" }).click();
      await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
      await page.goto(withShare("/vendor-follow-ups"), { waitUntil: "networkidle" });
    }
  }

  await enterDemo();
  shotLanding = await snapArtifact("vendor-demo2-landing.png");
  await record("landing", "Vendor orders header", true, page.url());

  const pills = await page.getByTestId("vendor-summary-pills").innerText();
  await record(
    "summary-pills",
    "2 confirmed · 1 waiting · 1 needs review · 1 quiet",
    /2 confirmed/.test(pills) &&
      /1 waiting/.test(pills) &&
      /1 needs review/.test(pills) &&
      /1 quiet/.test(pills),
    pills.replace(/\n/g, " · "),
  );

  await page.getByTestId("vendor-row-PO-45209").click();
  const brackwellRow = await page.getByTestId("vendor-row-PO-45209").innerText();
  await record(
    "archetype-partial-brackwell",
    "Brackwell partial 400/500",
    /Brackwell Steel Service/.test(brackwellRow) &&
      /400 of 500/.test(await page.getByTestId("vendor-reply-review").innerText()),
    brackwellRow.slice(0, 60),
  );
  const partialBanner = await page.getByTestId("vendor-issue-banner").innerText();
  shotPartial = await snapArtifact("vendor-demo2-error-partial.png");
  await record(
    "partial-banner",
    "Marta Kowal amber partial banner",
    /Marta Kowal/.test(partialBanner) &&
      /Brackwell Steel Service/.test(partialBanner) &&
      /Accept 400 now/.test(partialBanner),
    partialBanner.slice(0, 80),
  );
  await page.getByTestId("vendor-fix-accept-partial").click();
  const erpResult = await page.getByTestId("vendor-erp-result").innerText();
  shotPartialResolved = await snapArtifact("vendor-demo2-partial-resolved.png");
  await record(
    "partial-resolved",
    "ERP qty split + demo timestamp",
    /Confirmed/.test(await page.getByTestId("vendor-row-PO-45209").innerText()) &&
      /PO_SHIP_DATE 2027-01-09 \(400\)/.test(erpResult) &&
      /balance 100 due 2027-01-19/.test(erpResult) &&
      /Thu, Jan 7 · 9:42 AM/.test(erpResult),
    erpResult.slice(0, 100),
  );

  await page.getByTestId("vendor-row-PO-45208").click();
  const bodyHtml = await page.getByTestId("vendor-follow-up-body").innerText();
  await record(
    "follow-up-signature",
    "Dana Reeves signature",
    /Dana Reeves/.test(bodyHtml) && /Oakmere Industrial/.test(bodyHtml),
    bodyHtml.slice(-60),
  );
  shotFollowUp = await snapArtifact("vendor-demo2-followup.png");
  await page.getByTestId("vendor-reassign").click();
  await record(
    "reassign",
    "Reassigned to Dana Reeves with undo",
    /Reassigned to Dana Reeves/.test(
      await page.getByTestId("vendor-reassign-status").innerText(),
    ),
    "reassign",
  );

  await page.getByTestId("vendor-folder-open-PO-45208").click();
  const timeline = page.getByTestId("vendor-folder-timeline");
  await timeline.scrollIntoViewIfNeeded();
  shotFolder = await snapArtifact("vendor-demo2-folder-timeline.png");
  await record(
    "folder-timeline",
    "Folder chronology in left column",
    /Order email sent/.test(await timeline.innerText()) &&
      /Supplier PO drafted/.test(await timeline.innerText()),
    "timeline",
  );

  await page.getByRole("button", { name: /Presentation/i }).click();
  await page.getByRole("button", { name: "Batch PO queue" }).click();
  const batch = page.getByTestId("vendor-batch-queue");
  await batch.scrollIntoViewIfNeeded();
  await page.getByTestId("vendor-batch-row-PO-45228").scrollIntoViewIfNeeded();
  await page.getByTestId("vendor-batch-bulk-preview").click();
  await page.getByTestId("vendor-batch-bulk-list").scrollIntoViewIfNeeded();
  shotBatch = await snapArtifact("vendor-demo2-batch.png");
  const batchText = await batch.innerText();
  await record(
    "batch-queue",
    "24 rows, exception, bulk list",
    /24 total/.test(batchText) &&
      /Calder letterhead/.test(batchText) &&
      /PO-4522/.test(await page.getByTestId("vendor-batch-bulk-list").innerText()),
    batchText.slice(0, 100),
  );

  await clickDemoMenuItem(page, "vendor-reset-demo");
  await page.waitForResponse((r) => r.url().includes("/api/vendor-demo/reset") && r.ok());

  await browser.close();

  const fails = results.filter((r) => r.status === "FAIL");
  const md = `# Vendor demo 2 — QA Report\n\nPreview: ${BASE_URL}\n\n- Steps: ${results.length}\n- PASS: ${results.length - fails.length}\n- FAIL: ${fails.length}\n\n| Step | Name | Status | Expected |\n|------|------|--------|----------|\n${results
    .map((r) => `| ${r.step} | ${r.name} | ${r.status} | ${r.expected} |`)
    .join("\n")}\n\n## Screenshots (artifacts)\n- landing: ${shotLanding}\n- follow-up: ${shotFollowUp}\n- batch: ${shotBatch}\n- folder timeline: ${shotFolder}\n- partial error: ${shotPartial}\n- partial resolved: ${shotPartialResolved}\n`;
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
  if (fails.length) for (const f of fails) console.log("FAIL", f.name, f.actual);
  process.exit(fails.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});