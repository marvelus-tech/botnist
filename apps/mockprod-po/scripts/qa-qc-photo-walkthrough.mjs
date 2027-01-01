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

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await enterRoute(page, "/qc-photos");
  await resetQc(page);

  await page.getByTestId("qc-photos-page").waitFor();
  const status0 = await page.getByTestId("qc-status-line").innerText();
  await record(
    page,
    "landing",
    "QC layout + Tessaro status",
    /24-131/.test(status0) && (await page.getByTestId("qc-phone-frame").count()) === 1,
    status0,
  );
  await snapArtifact(page, "qc-demo4-landing.png");

  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-reading-tag").waitFor({ timeout: 5000 });
  await snapArtifact(page, "qc-demo4-tag-capture-reading.png");
  await record(page, "tag-reading", "Reading tag state", true, "reading");

  await page.getByTestId("qc-tag-confirmed").waitFor({ timeout: 5000 });
  const folder = await page.getByTestId("qc-folder-path").innerText();
  await snapArtifact(page, "qc-demo4-tag-confirmed.png");
  await record(
    page,
    "tag-confirmed",
    "Folder path Customers/Kessler-Dunn",
    /Kessler-Dunn/.test(folder) && /24-127/.test(folder),
    folder,
  );

  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-checklist").waitFor();
  await page.getByTestId("qc-shutter").click();
  await snapArtifact(page, "qc-demo4-filing-checklist.png");
  const check = await page.getByTestId("qc-checklist").innerText();
  await record(page, "capture-checklist", "Checklist updates", /front|✓/i.test(check), check.slice(0, 40));

  await ensurePresenter(page);
  await page.getByRole("button", { name: "Failed upload" }).click();
  await page.getByTestId("qc-next-unit").click();
  await page.getByTestId("qc-banner").waitFor();
  await snapArtifact(page, "qc-demo4-next-unit-pending.png");
  const banner = await page.getByTestId("qc-banner").innerText();
  await record(
    page,
    "next-unit-warn",
    "Amber pending upload warning",
    /Uploads still pending/.test(banner),
    banner.slice(0, 60),
  );

  await page.getByRole("button", { name: "Unreadable tag" }).click();
  await snapArtifact(page, "qc-demo4-unreadable-tag.png");
  const ub = await page.getByTestId("qc-banner").innerText();
  await record(page, "unreadable-tag", "Unreadable tag banner", /Tag unreadable/.test(ub), ub.slice(0, 50));

  await resetQc(page);
  await ensurePresenter(page);
  await page.getByRole("button", { name: "Failed upload" }).click();
  if ((await page.getByTestId("qc-office-panel").count()) === 0) {
    await page.getByTestId("qc-office-toggle").click();
  }
  await page.getByTestId("qc-office-panel").waitFor();
  await page.getByTestId("qc-reassign-btn").click();
  await page.getByTestId("qc-undo-reassign").waitFor();
  await snapArtifact(page, "qc-demo4-office-reassign.png");
  await record(page, "office-reassign", "Office reassign + undo", true, "reassign");

  await resetQc(page);
  await page.getByTestId("qc-job-card-24-131").click();
  await page.getByTestId("qc-gallery").waitFor();
  await page.getByTestId("qc-share-gallery").click();
  await page.getByTestId("qc-share-draft").waitFor();
  await snapArtifact(page, "qc-demo4-dent-claim-share-draft.png");
  await page.getByTestId("qc-approve-share").click();
  await record(page, "share-draft", "Dent-claim share email draft", true, "approved");
  await closeGalleryIfOpen(page);

  await resetQc(page);
  await ensurePresenter(page);
  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("qc-gallery").waitFor();
  await page.getByTestId("qc-erp-write").click();
  await page.getByTestId("qc-erp-result").waitFor();
  await snapArtifact(page, "qc-demo4-erp-timeout.png");
  await page.getByTestId("qc-erp-retry").click();
  await snapArtifact(page, "qc-demo4-erp-note.png");
  const erp = await page.getByTestId("qc-erp-result").innerText();
  await record(page, "erp-note", "ERP note written after retry", /JOB_PHOTOS|Written/.test(erp), erp.slice(0, 60));

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await enterRoute(mobile, "/qc-photos");
  await mobile.getByTestId("qc-photos-page").waitFor();
  await mobile.screenshot({ path: path.join(OUT_DIR, "390-mobile-landing.png") });
  await record(mobile, "mobile-390", "390px shell renders", true, "ok");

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
      "qc-demo4-dent-claim-share-draft.png",
      "qc-demo4-erp-timeout.png",
      "qc-demo4-erp-note.png",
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