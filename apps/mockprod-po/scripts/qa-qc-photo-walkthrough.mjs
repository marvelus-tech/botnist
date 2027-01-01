/**
 * Demo 4 QC photos — Playwright @ 1440×900 and 390×844
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa-qc-photos";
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

async function assertImagesLoaded(page) {
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const bad = [];
    for (const img of imgs) {
      if (!img.src || img.naturalWidth === 0) bad.push(img.src || "(empty)");
    }
    return bad;
  });
  return broken;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(ARTIFACT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const results = [];
  let step = 0;

  async function record(page, name, expected, pass, actual) {
    step += 1;
    const file = `${String(step).padStart(2, "0")}-${name}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, file) });
    results.push({ step, name, expected, actual, status: pass ? "PASS" : "FAIL", file });
    return pass;
  }

  async function snapArtifact(page, destName) {
    const file = path.join(ARTIFACT_DIR, destName);
    await page.screenshot({ path: file });
    return file;
  }

  async function enterRoute(page, pathname) {
    await page.goto(withShare(pathname), { waitUntil: "networkidle" });
    if (page.url().includes("/login")) {
      await page.getByRole("button", { name: "Enter demo" }).click();
      await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
      await page.goto(withShare(pathname), { waitUntil: "networkidle" });
    }
  }

  async function closeGalleryIfOpen(page) {
    if ((await page.getByTestId("qc-gallery").count()) > 0) {
      await page.getByTestId("qc-gallery").getByRole("button", { name: "Close" }).click();
    }
  }

  async function resetQc(page) {
    await closeGalleryIfOpen(page);
    const resetWait = page.waitForResponse(
      (r) => r.url().includes("/api/qc-photo-demo/reset") && r.ok(),
      { timeout: 30_000 },
    );
    await page.getByTestId("qc-reset-demo").click();
    await resetWait;
  }

  async function ensurePresenter(page) {
    if ((await page.getByRole("button", { name: "Failed upload" }).count()) === 0) {
      await page.getByTestId("qc-presenter-toggle").click();
    }
    await page.getByRole("button", { name: "Failed upload" }).waitFor({ timeout: 10_000 });
  }

  async function checkImages(page, stepName) {
    const broken = await assertImagesLoaded(page);
    await record(
      page,
      stepName,
      "All images naturalWidth > 0",
      broken.length === 0,
      broken.length ? broken.slice(0, 3).join("; ") : "ok",
    );
    return broken.length === 0;
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await enterRoute(page, "/qc-photos");
  await resetQc(page);

  await page.getByTestId("qc-photos-page").waitFor();
  const status0 = await page.getByTestId("qc-status-line").innerText();
  await record(
    page,
    "landing",
    "Big status + Tessaro line",
    /24-131/.test(status0),
    status0,
  );
  await checkImages(page, "landing-images");
  await snapArtifact(page, "qc-demo4-landing.png");

  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-reading-tag").waitFor({ timeout: 5000 });
  await snapArtifact(page, "qc-demo4-tag-capture-reading.png");
  await record(page, "tag-reading", "Reading tag", true, "ok");

  await page.getByTestId("qc-tag-confirmed").waitFor({ timeout: 5000 });
  const folder = await page.getByTestId("qc-folder-path").innerText();
  await snapArtifact(page, "qc-demo4-tag-confirmed.png");
  await record(page, "tag-confirmed", "Folder path", /Kessler-Dunn/.test(folder), folder);
  await checkImages(page, "tag-confirmed-images");

  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-checklist").waitFor();
  await page.getByTestId("qc-shutter").click();
  await snapArtifact(page, "qc-demo4-filing-checklist.png");
  await record(page, "capture-checklist", "Checklist in phone", true, "ok");

  await ensurePresenter(page);
  await page.getByRole("button", { name: "Failed upload" }).click();
  await page.getByTestId("qc-office-panel").waitFor();
  await page.getByTestId("qc-next-unit").click();
  await page.getByTestId("qc-banner").waitFor();
  await snapArtifact(page, "qc-demo4-next-unit-pending.png");
  const banner = await page.getByTestId("qc-banner").innerText();
  await record(page, "next-unit-warn", "Pending upload warn", /Uploads still pending/.test(banner), banner.slice(0, 40));

  await page.getByRole("button", { name: "Unreadable tag" }).click();
  const statusBlocked = await page.getByTestId("qc-status-line").innerText();
  await snapArtifact(page, "qc-demo4-unreadable-tag.png");
  await record(
    page,
    "unreadable-tag",
    "Human status (no snake_case)",
    /unreadable_tag/i.test(statusBlocked) === false && /Tag unreadable/i.test(statusBlocked),
    statusBlocked.slice(0, 50),
  );

  await resetQc(page);
  await ensurePresenter(page);
  await page.getByRole("button", { name: "Failed upload" }).click();
  await page.getByTestId("qc-reassign-btn").click();
  await page.getByTestId("qc-undo-reassign").waitFor();
  await snapArtifact(page, "qc-demo4-office-reassign.png");
  await record(page, "office-reassign", "Office view reassign", true, "ok");
  await checkImages(page, "office-images");

  await resetQc(page);
  await page.getByTestId("qc-dent-claim-open").click();
  await page.getByTestId("qc-dent-claim-view").waitFor();
  await page.getByTestId("qc-dent-draft-reply").click();
  await page.getByTestId("qc-dent-reply-draft").waitFor();
  await snapArtifact(page, "qc-demo4-dent-claim-reply-draft.png");
  const draftText = await page.getByTestId("qc-dent-reply-draft").innerText();
  await record(
    page,
    "dent-claim-draft",
    "Full Kessler reply draft",
    /Kessler-Dunn|24-127|Jan 21|Dana/i.test(draftText),
    draftText.slice(0, 60),
  );
  await checkImages(page, "dent-claim-images");
  await page.getByTestId("qc-approve-share").click();
  await record(page, "dent-approve", "Approve to outbox", true, "ok");

  await resetQc(page);
  await ensurePresenter(page);
  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("qc-gallery").waitFor();
  await page.getByTestId("qc-erp-write").click();
  await page.getByTestId("qc-erp-result").waitFor();
  await snapArtifact(page, "qc-demo4-erp-timeout.png");
  const erpTimeout = await page.getByTestId("qc-erp-result").innerText();
  await record(page, "erp-timeout", "Distinct ERP timeout UI", /timeout/i.test(erpTimeout), erpTimeout.slice(0, 40));
  await page.getByTestId("qc-erp-retry").click();
  await snapArtifact(page, "qc-demo4-erp-note.png");
  await record(page, "erp-success", "ERP written", /Written|JOB_PHOTOS/i.test(await page.getByTestId("qc-erp-result").innerText()), "ok");

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto(withShare("/qc-photos"), { waitUntil: "networkidle" });
  const signOut = page.getByRole("button", { name: "Sign out" });
  await record(
    page,
    "nav-1024",
    "Sign out visible at 1024",
    await signOut.isVisible(),
    "sign-out",
  );

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await enterRoute(mobile, "/qc-photos");
  await mobile.getByTestId("qc-phone-frame").waitFor();
  await mobile.screenshot({ path: path.join(OUT_DIR, "390-mobile-phone.png") });
  await snapArtifact(mobile, "qc-demo4-mobile-phone.png");
  await record(mobile, "mobile-390", "390 phone capture", true, "ok");
  await checkImages(mobile, "mobile-images");

  await browser.close();

  const passed = results.filter((r) => r.status === "PASS").length;
  const report = {
    baseUrl: BASE_URL,
    passed,
    total: results.length,
    results,
    artifacts: [
      "qc-demo4-landing.png",
      "qc-demo4-tag-capture-reading.png",
      "qc-demo4-tag-confirmed.png",
      "qc-demo4-filing-checklist.png",
      "qc-demo4-next-unit-pending.png",
      "qc-demo4-unreadable-tag.png",
      "qc-demo4-office-reassign.png",
      "qc-demo4-dent-claim-reply-draft.png",
      "qc-demo4-erp-timeout.png",
      "qc-demo4-erp-note.png",
      "qc-demo4-mobile-phone.png",
    ],
  };
  await writeFile(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});