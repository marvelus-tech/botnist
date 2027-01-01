/**
 * Demo 2 vendor follow-ups — Playwright @ 1440×900, content assertions only.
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
    "landing",
    "Vendor orders header",
    await page.getByRole("heading", { name: "Vendor orders" }).isVisible(),
    page.url(),
  );

  const headerText = await page.locator(".vendor-demo-shell header").innerText();
  await record(
    "summary-pills",
    "Thu Jan 7, 2 confirmed, 1 quiet",
    /Thu, Jan 7/.test(headerText) &&
      /2 confirmed/.test(headerText) &&
      /1 quiet/.test(headerText),
    headerText.slice(0, 120),
  );

  await page.getByTestId("vendor-row-PO-45206").click();
  const whitlow = await page.getByTestId("vendor-reply-review").innerText();
  await record(
    "archetype-firm-whitlow",
    "Whitlow firm confirmation + tracking",
    /PRO987654321/.test(whitlow) && /Whitlow regular truck/.test(whitlow),
    whitlow.slice(0, 80),
  );
  await record(
    "erp-written-whitlow",
    "ERP result written for confirmed PO",
    /Written — confirmed ship/.test(await page.getByTestId("vendor-erp-preview").innerText()),
    "erp",
  );

  await page.getByTestId("vendor-row-PO-45207").click();
  const calder = await page.getByTestId("vendor-reply-review").innerText();
  await record(
    "archetype-vague-calder",
    "Calder acknowledged no date",
    /will advise/.test(calder) &&
      /Acknowledged, no date/.test(await page.getByTestId("vendor-row-PO-45207").innerText()),
    calder.slice(0, 60),
  );

  await page.getByTestId("vendor-row-PO-45209").click();
  const partial = await page.getByTestId("vendor-issue-banner").innerText();
  const partialPill = await page.getByTestId("vendor-review-checks").innerText();
  await record(
    "archetype-partial-tolland",
    "Tolland 400 of 500 partial warning",
    /400 of 500/.test(await page.getByTestId("vendor-reply-review").innerText()) &&
      /Partial quantity/.test(partial) &&
      /Partial quantity/.test(partialPill),
    partial.slice(0, 80),
  );
  await page.getByTestId("vendor-fix-accept").click();
  await record(
    "partial-resolved",
    "Accept partial clears review",
    (await page.getByTestId("vendor-issue-banner").count()) === 0,
    "banner-gone",
  );

  await page.getByTestId("vendor-row-PO-45208").click();
  await record(
    "quiet-follow-up",
    "Follow-up single body with highlights",
    (await page.getByTestId("vendor-follow-up-body").isVisible()) &&
      (await page.getByTestId("vendor-follow-up-edit").count()) === 0,
    "follow-up",
  );
  await page.getByTestId("vendor-reassign").click();
  await record(
    "reassign",
    "Reassign to Dana",
    /dana@oakmere\.example/.test(await page.getByTestId("vendor-assignment").innerText()),
    "assignment",
  );

  await page.getByTestId("vendor-folder-open-PO-45208").click();
  await record(
    "folder-timeline",
    "Folder chronology visible",
    (await page.getByTestId("vendor-folder-timeline").isVisible()) &&
      /Order email sent/.test(await page.getByTestId("vendor-folder-timeline").innerText()),
    "timeline",
  );

  await page.getByTestId("vendor-follow-up-approve").click();
  await record(
    "follow-up-undo",
    "Approve shows undo toast",
    await page.getByTestId("vendor-follow-up-undo").isVisible(),
    "undo",
  );

  await page.getByTestId("vendor-reset-demo").click();
  await page.waitForResponse((r) => r.url().includes("/api/vendor-demo/reset") && r.ok());
  await page.waitForTimeout(400);

  await page.getByRole("button", { name: /Presentation/i }).click();
  await page.getByTestId("vendor-presenter-launcher").waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Supplier replied first" }).click();
  await record(
    "auto-cancel-draft",
    "Draft cancelled notice",
    /draft cancelled/i.test(
      (await page.getByTestId("vendor-draft-cancelled").innerText()) ?? "",
    ),
    "cancel",
  );

  await page.getByRole("button", { name: "Inbox failed" }).click();
  await record(
    "inbox-failed",
    "Inbox connection failed state",
    /connection failed/i.test(await page.getByTestId("vendor-inbox-status").innerText()),
    "inbox",
  );

  await page.getByRole("button", { name: "Wrong PO match" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const wrongBanner = await page.getByTestId("vendor-issue-banner").innerText();
  await record("error-wrong-po", "Wrong PO banner + fail pill", /wrong PO/i.test(wrongBanner), wrongBanner.slice(0, 60));
  await page.getByTestId("vendor-fix-rematch").click();
  await record("error-wrong-po-fix", "Re-link resolves", (await page.getByTestId("vendor-issue-banner").count()) === 0, "fixed");

  await page.getByRole("button", { name: "Date past job" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const dateBanner = await page.getByTestId("vendor-issue-banner").innerText();
  await record("error-date-job", "Date threatens job", /threatens/i.test(dateBanner), dateBanner.slice(0, 60));
  await page.getByTestId("vendor-fix-accept").click();

  await page.getByRole("button", { name: "Bounced email" }).click();
  await page.getByTestId("vendor-row-PO-45208").click();
  const bounceApprove = page.getByTestId("vendor-follow-up-approve");
  await record(
    "error-bounced-block",
    "Bounced blocks approve",
    (await bounceApprove.isDisabled()) &&
      /Recipient/.test(await page.getByTestId("vendor-review-checks").innerText()),
    "blocked",
  );
  await page.getByTestId("vendor-fix-email").click();

  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("vendor-row-PO-45207").click();
  const erpText = await page.getByTestId("vendor-erp-preview").innerText();
  await record("error-erp-timeout", "ERP timeout message", /timed out/i.test(erpText), erpText.slice(0, 60));
  await page.getByTestId("vendor-erp-retry").click();
  await record(
    "error-erp-retry",
    "ERP retry writes result",
    /Written — confirmed ship/.test(await page.getByTestId("vendor-erp-preview").innerText()),
    "erp-ok",
  );

  await page.getByRole("button", { name: "Batch PO queue" }).click();
  const batchText = await page.getByTestId("vendor-batch-queue").innerText();
  await record(
    "batch-queue",
    "24 row batch with wrong attachment",
    /24 total/.test(batchText) && /Calder letterhead/.test(batchText),
    batchText.slice(0, 80),
  );
  await page.getByTestId("vendor-batch-bulk-preview").click();
  await record(
    "batch-bulk-preview",
    "Bulk approval list visible",
    await page.getByTestId("vendor-batch-bulk-list").isVisible(),
    "bulk-list",
  );
  const exceptionPo = await page.getByTestId("vendor-batch-row-PO-45228").isVisible();
  if (exceptionPo) {
    await page.getByTestId("vendor-batch-row-PO-45228").click();
    await page.getByTestId("vendor-batch-approve-row").click();
  }
  await page.getByTestId("vendor-batch-approve-clean").click();

  await page.getByTestId("vendor-follow-up-discard").click().catch(() => {});
  await page.goto(withShare("/demos"), { waitUntil: "networkidle" });
  await record(
    "demos-live",
    "Demo 2 open link",
    await page.getByRole("link", { name: "Open demo" }).nth(1).isVisible(),
    "/demos",
  );

  await browser.close();

  const fails = results.filter((r) => r.status === "FAIL");
  const md = `# Vendor demo 2 — QA Report\n\nPreview: ${BASE_URL}\n\n- Steps: ${results.length}\n- PASS: ${results.length - fails.length}\n- FAIL: ${fails.length}\n\n| Step | Name | Status | Expected |\n|------|------|--------|----------|\n${results
    .map((r) => `| ${r.step} | ${r.name} | ${r.status} | ${r.expected} |`)
    .join("\n")}\n`;
  const repoReport = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    "..",
    "qa",
    "QA-REPORT.md",
  );
  await mkdir(path.dirname(repoReport), { recursive: true });
  await writeFile(repoReport, md);
  await writeFile(path.join(OUT_DIR, "QA-REPORT.md"), md);
  await writeFile(path.join(OUT_DIR, "qa-results.json"), JSON.stringify(results, null, 2));

  console.log(`Vendor QA: ${results.length} steps, ${fails.length} FAIL`);
  if (fails.length) {
    for (const f of fails) console.log("FAIL", f.name, f.actual);
  }
  process.exit(fails.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});