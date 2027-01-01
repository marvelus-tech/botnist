/**
 * Captures reference-layout screenshots at 1440×900.
 * Usage: BASE_URL=https://your-preview.mockprod.example node scripts/capture-reference-layout.mjs
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
function withShare(pathname) {
  const url = `${BASE_URL}${pathname}`;
  if (!VERCEL_SHARE) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_vercel_share=${VERCEL_SHARE}`;
}
const OUT_DIR = process.env.OUT_DIR ?? "/opt/cursor/artifacts";
const VIEWPORT = { width: 1440, height: 900 };

if (!BASE_URL) {
  console.error("Set BASE_URL to the mockprod-po preview origin.");
  process.exit(1);
}

const { chromium } = await import("playwright");

async function signIn(page) {
  await page.goto(withShare("/login"), { waitUntil: "domcontentloaded" });
  const res = await page.request.post(`${BASE_URL}/api/demo/sign-in`);
  if (!res.ok()) {
    const body = await res.text();
    throw new Error(`Sign-in failed ${res.status}: ${body}`);
  }
  await page.goto(withShare("/"), { waitUntil: "networkidle" });
}

async function startScenario(page, scenario, sampleId) {
  const body = sampleId ? { scenario, sampleId } : { scenario };
  const res = await page.request.post(`${BASE_URL}/api/demo/start`, {
    data: body,
  });
  const json = await res.json();
  if (!res.ok()) throw new Error(json.error ?? "demo/start failed");
  return json.id;
}

async function waitForReviewBundle(page, orderId) {
  await page.waitForFunction(
    async (id) => {
      const r = await fetch(`/api/orders/${id}/review-bundle`);
      return r.ok;
    },
    orderId,
    { timeout: 60_000 },
  );
}

async function approveInReview(page) {
  const btn = page.locator("footer.demo-review-footer button.demo-cta");
  await btn.waitFor({ state: "visible", timeout: 30_000 });
  await page.waitForFunction(
    () => {
      const b = document.querySelector("footer.demo-review-footer button.demo-cta");
      return b && !b.disabled;
    },
    { timeout: 120_000 },
  );
  await btn.click();
}

async function waitPipelineDone(page) {
  await page.getByTestId("pipeline-done-pill").waitFor({ timeout: 120_000 });
  await page.getByText("STEP 04").waitFor({ timeout: 30_000 });
  await page.getByText("Operator checkpoint").waitFor();
}

function fileHash(buf) {
  return createHash("sha256").update(buf).digest("hex").slice(0, 12);
}

async function capture(page, name) {
  const file = path.join(OUT_DIR, name);
  await page.screenshot({ path: file, fullPage: false });
  const buf = await import("node:fs/promises").then((fs) => fs.readFile(file));
  return { file, bytes: buf.length, hash: fileHash(buf) };
}

async function openReviewModal(page, orderId) {
  await page.goto(withShare(`/?order=${orderId}&review=1`), {
    waitUntil: "networkidle",
  });
  await page.getByRole("dialog").waitFor({ timeout: 60_000 });
  await page.getByRole("heading", { name: /Review PO/ }).waitFor();
  await waitForReviewBundle(page, orderId);
  await page.waitForSelector("footer.demo-review-footer", { timeout: 30_000 });
}

async function processInboxMidwest(page) {
  await page.goto(withShare("/"), { waitUntil: "networkidle" });
  const process = page
    .locator("aside li")
    .filter({ hasText: "MWF-7721" })
    .getByRole("button", { name: "Process" });
  await process.click();
  await page.getByRole("dialog").waitFor({ timeout: 60_000 });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: VIEWPORT });
const page = await context.newPage();

await mkdir(OUT_DIR, { recursive: true });
await signIn(page);

const captures = {};

// 1 — Pipeline done (Inbox Process → review → approve → full flow)
await page.goto(withShare("/"), { waitUntil: "networkidle" });
const midwestRow = page.locator("li").filter({ hasText: "MWF-7721" });
await midwestRow.getByRole("button", { name: "Process" }).click();
await page.waitForURL((url) => url.searchParams.get("review") === "1", {
  timeout: 60_000,
});
const midwestId = new URL(page.url()).searchParams.get("order");
if (!midwestId) throw new Error("No order id after inbox Process");
await waitForReviewBundle(page, midwestId);
await approveInReview(page);
await page.waitForURL(
  (url) => url.pathname === "/" && !url.searchParams.get("review"),
  { timeout: 120_000 },
);
await waitPipelineDone(page);
captures.done = await capture(page, "demo1-pipeline-done.png");

// 2 — Review happy (fresh PO, modal open)
const happyId = await startScenario(page, "happy", "midwest-clean");
await openReviewModal(page, happyId);
captures.reviewHappy = await capture(page, "demo1-review-modal-happy.png");

// 3 — Review discrepancy
const discId = await startScenario(page, "total-discrepancy");
await openReviewModal(page, discId);
await page.getByText(/total is off by/i).waitFor({ timeout: 30_000 });
captures.reviewDisc = await capture(page, "demo1-review-modal-discrepancy.png");

// 4 — ERP failed pipeline
const erpId = await startScenario(page, "erp-failure");
await openReviewModal(page, erpId);
await approveInReview(page);
await page
  .getByText(/Not saved to the ERP|ERP connection timed out/i)
  .first()
  .waitFor({ timeout: 60_000 });
await page.getByRole("button", { name: "Close" }).click();
await page.goto(withShare(`/?order=${erpId}`), { waitUntil: "networkidle" });
await page.getByTestId("reference-pipeline").waitFor({ timeout: 60_000 });
await page.getByText("Retry safely").first().waitFor({ timeout: 60_000 });
await page.getByText("STEP 06").waitFor();
captures.erpFailed = await capture(page, "demo1-pipeline-erp-failed.png");

// 5 — Outbox inline on done order
await page.goto(withShare(`/?order=${midwestId}`), { waitUntil: "networkidle" });
await waitPipelineDone(page);
await page.getByTestId("open-outbox-inline").click();
await page.getByTestId("outbox-inline").waitFor({ timeout: 30_000 });
await page.getByText("Sent after approval").waitFor({ timeout: 15_000 });
captures.outbox = await capture(page, "demo1-outbox-email-open.png");

await browser.close();

const hashes = new Set();
let ok = true;
for (const [key, meta] of Object.entries(captures)) {
  console.log(`${key}: ${meta.bytes} bytes sha=${meta.hash} → ${meta.file}`);
  if (hashes.has(meta.hash)) {
    console.error(`DUPLICATE screenshot hash for ${key}`);
    ok = false;
  }
  hashes.add(meta.hash);
  if (meta.bytes < 120_000) {
    console.error(`${key}: file suspiciously small (${meta.bytes} bytes)`);
    ok = false;
  }
}

const manifest = path.join(OUT_DIR, "demo1-capture-manifest.json");
await writeFile(manifest, JSON.stringify(captures, null, 2));
console.log(`Wrote ${manifest}`);
process.exit(ok ? 0 : 1);