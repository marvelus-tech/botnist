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
const { clickDemoMenuItem } = await import("./qa-demo-menu.mjs");

function withShare(p) {
  const url = `${BASE_URL}${p}`;
  if (!VERCEL_SHARE) return url;
  return `${url}${url.includes("?") ? "&" : "?"}_vercel_share=${VERCEL_SHARE}`;
}

async function assertImagesLoaded(page) {
  return page.evaluate(() => {
    const bad = [];
    for (const img of document.querySelectorAll("img")) {
      if (!img.src || img.naturalWidth === 0) bad.push(img.src || "(empty)");
    }
    return bad;
  });
}

async function assertNavInViewport(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const more = document.querySelector('[data-testid="nav-more-toggle"]');
    if (!more) return { ok: false, reason: "no More button" };
    const mr = more.getBoundingClientRect();
    if (mr.right > vw - 2 || mr.left < 0) return { ok: false, reason: "More clipped" };
  if ((more.textContent || "").trim() !== "More") return { ok: false, reason: "More label wrong" };

    const queueInBar = document.querySelector('[data-testid="app-nav-primary"] a[href="/queue"]');
    if (queueInBar && queueInBar.getBoundingClientRect().width > 2) {
      return { ok: false, reason: "Queue still in bar below 1200px" };
    }

    const primary = document.querySelector('[data-testid="app-nav-primary"]');
    if (primary) {
      for (const el of primary.querySelectorAll("a")) {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden") continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2) continue;
        if (r.right > vw - 2 || r.left < 0)
          return { ok: false, reason: `${(el.textContent || "").trim()} clipped` };
        if (el.scrollWidth > el.clientWidth + 2)
          return { ok: false, reason: `${(el.textContent || "").trim()} truncated` };
      }
    }
    return { ok: true, reason: "ok" };
  });
}

async function assertNavSingleRow(page) {
  return page.evaluate(() => {
    const row = document.querySelector('[data-testid="app-nav"]');
    if (!row) return { ok: false, reason: "no nav row" };
    if (row.getBoundingClientRect().height > 52) {
      return { ok: false, reason: `nav row height ${Math.round(row.getBoundingClientRect().height)}` };
    }
    const more = document.querySelector('[data-testid="nav-more-toggle"]');
    const primary = document.querySelector('[data-testid="app-nav-primary"]');
    if (!more || !primary) return { ok: false, reason: "missing nav parts" };
    const tops = new Set([Math.round(more.getBoundingClientRect().top)]);
    for (const el of primary.querySelectorAll("a")) {
      if (el.getBoundingClientRect().width < 2) continue;
      tops.add(Math.round(el.getBoundingClientRect().top));
    }
    const topVals = [...tops];
    const spread = Math.max(...topVals) - Math.min(...topVals);
    if (spread > 8) return { ok: false, reason: `nav baselines spread ${spread}px` };
    return { ok: true, reason: "ok" };
  });
}

async function assertViewfinderCover(page) {
  return page.evaluate(() => {
    const box = document.querySelector('[data-testid="qc-viewfinder"]');
    const img = document.querySelector('[data-testid="qc-viewfinder-img"]');
    if (!box || !img) return { ok: false, reason: "missing viewfinder" };
    if (img.naturalWidth === 0) return { ok: false, reason: "viewfinder image not loaded" };
    const br = box.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    if (ir.width < br.width - 2 || ir.height < br.height - 2) {
      return { ok: false, reason: "viewfinder image does not cover frame" };
    }
    return { ok: true, reason: "ok" };
  });
}

async function assertMobileNav(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const primary = document.querySelector('[data-testid="app-nav-primary"]');
    if (primary) {
      for (const el of primary.querySelectorAll("a")) {
        const r = el.getBoundingClientRect();
        if (r.width > 2) return { ok: false, reason: "primary nav link visible on phone" };
      }
    }
    const more = document.querySelector('[data-testid="nav-more-toggle"]');
    if (!more || more.getBoundingClientRect().width < 4) return { ok: false, reason: "More missing" };
    const header = document.querySelector("header");
    if (!header) return { ok: false, reason: "no header" };
    for (const el of header.querySelectorAll("a, button")) {
      const label = (el.textContent || "").trim();
      if (!label || label === "Sign out") continue;
      if (label === "BOTNIST" || label === "More" || label === "D" || label.length === 1) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2) continue;
      if (primary?.contains(el)) continue;
      if (r.right > vw - 2 || r.left < 0) return { ok: false, reason: `${label} clipped` };
      if (el.scrollWidth > el.clientWidth + 2) return { ok: false, reason: `${label} truncated` };
    }
    return { ok: true, reason: "ok" };
  });
}

async function assertNavNoOverlap(page) {
  return page.evaluate(() => {
    const nav = document.querySelector('[data-testid="app-nav"]');
    const user = document.querySelector('[data-testid="header-user"]');
    if (!nav || !user) return { ok: false, reason: "missing nodes" };
    const nr = nav.getBoundingClientRect();
    const ur = user.getBoundingClientRect();
    const overlap = nr.right > ur.left - 6;
    const navItems = nav.querySelectorAll("a, button");
    for (let i = 0; i < navItems.length; i++) {
      for (let j = i + 1; j < navItems.length; j++) {
        const a = navItems[i].getBoundingClientRect();
        const b = navItems[j].getBoundingClientRect();
        const hit =
          a.right > b.left &&
          b.right > a.left &&
          a.bottom > b.top &&
          b.bottom > a.top;
        if (hit) return { ok: false, reason: "nav items overlap" };
      }
    }
    return { ok: !overlap, reason: overlap ? "nav overlaps user" : "ok" };
  });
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
    await page.screenshot({ path: path.join(ARTIFACT_DIR, destName) });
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
    if (!res.ok()) {
      const body = await res.text();
      throw new Error(`Sign-in failed ${res.status}: ${body}`);
    }
    await page.goto(withShare("/"), { waitUntil: "networkidle" });
  }

  async function enterRoute(page, pathname) {
    await page.goto(withShare(pathname), { waitUntil: "networkidle" });
    if (page.url().includes("/login")) {
      await signIn(page);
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
    await clickDemoMenuItem(page, "qc-reset-demo");
    await resetWait;
  }

  async function ensurePresenter(page) {
    if ((await page.getByRole("button", { name: "Failed upload" }).count()) === 0) {
      await clickDemoMenuItem(page, "qc-presenter-toggle");
    }
    await page.getByRole("button", { name: "Failed upload" }).waitFor({ timeout: 10_000 });
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(page);
  await enterRoute(page, "/qc-photos");
  await resetQc(page);

  await page.getByTestId("qc-photos-page").waitFor();
  const nav1024 = await assertNavNoOverlap(page);
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto(withShare("/qc-photos"), { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const q = document.querySelector('[data-testid="app-nav-primary"] a[href="/queue"]');
    return !q || q.getBoundingClientRect().width < 2;
  });
  const navAt1024 = await assertNavNoOverlap(page);
  const row1024 = await assertNavSingleRow(page);
  const vp1024 = await assertNavInViewport(page);
  await record(
    page,
    "nav-1024",
    "Single-row nav in viewport at 1024",
    navAt1024.ok && row1024.ok && vp1024.ok,
    navAt1024.ok && row1024.ok && vp1024.ok
      ? "ok"
      : [navAt1024, row1024, vp1024].filter((r) => !r.ok).map((r) => r.reason).join("; "),
  );
  await snapArtifact(page, "qc-demo4-nav-1024.png");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(withShare("/qc-photos"), { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const q = document.querySelector('[data-testid="app-nav-primary"] a[href="/queue"]');
    return q && q.getBoundingClientRect().width > 2;
  });
  const row1440 = await assertNavSingleRow(page);
  await record(page, "nav-1440", "Single-row nav at 1440", row1440.ok, row1440.reason);

  const status0 = await page.getByTestId("qc-status-line").innerText();
  await record(page, "landing", "Tessaro status", /24-131/.test(status0), status0);
  const broken = await assertImagesLoaded(page);
  await record(page, "landing-images", "Images load", broken.length === 0, broken[0] ?? "ok");
  await snapArtifact(page, "qc-demo4-landing.png");

  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-reading-tag").waitFor({ timeout: 5000 });
  await snapArtifact(page, "qc-demo4-tag-capture-reading.png");

  await page.getByTestId("qc-tag-confirmed").waitFor({ timeout: 5000 });
  await snapArtifact(page, "qc-demo4-tag-confirmed.png");
  await page.getByTestId("qc-shutter").click();
  await page.getByTestId("qc-checklist").waitFor();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="qc-viewfinder-img"]');
    return img && img.naturalWidth > 0;
  });
  const vfCover = await assertViewfinderCover(page);
  const checkedCount = await page.evaluate(() => {
    const chips = document.querySelectorAll('[data-testid="qc-checklist"] span');
    let n = 0;
    for (const c of chips) {
      if (c.className.includes("success-soft")) n += 1;
    }
    return n;
  });
  await snapArtifact(page, "qc-demo4-filing-checklist.png");
  await record(
    page,
    "filing-checklist",
    "Viewfinder covers frame; checklist matches folder",
    vfCover.ok && checkedCount >= 4,
    vfCover.ok ? `${checkedCount} views checked` : vfCover.reason,
  );

  await ensurePresenter(page);
  await page.getByRole("button", { name: "Failed upload" }).click();
  await page.getByTestId("qc-office-panel").waitFor();
  const exCount = await page.getByTestId("qc-office-panel").getByRole("listitem").count();
  await snapArtifact(page, "qc-demo4-office-reassign.png");
  await record(page, "office-exceptions", "Several office exceptions", exCount >= 4, String(exCount));
  await page.getByTestId("qc-reassign-btn").first().click();
  await record(page, "office-reassign", "Reassign + undo", await page.getByTestId("qc-undo-reassign").isVisible(), "ok");

  await page.getByRole("button", { name: "Unreadable tag" }).click();
  const statusBlocked = await page.getByTestId("qc-status-line").innerText();
  await snapArtifact(page, "qc-demo4-unreadable-tag.png");
  await record(
    page,
    "unreadable-human",
    "Human blocked copy",
    !/unreadable_tag/i.test(statusBlocked),
    statusBlocked.slice(0, 40),
  );

  await resetQc(page);
  await page.getByTestId("qc-dent-claim-open").click();
  await page.getByTestId("qc-dent-draft-reply").click();
  const draftPanel = page.getByTestId("qc-dent-reply-draft");
  await draftPanel.waitFor();
  await draftPanel.scrollIntoViewIfNeeded();
  await draftPanel.screenshot({ path: path.join(ARTIFACT_DIR, "qc-demo4-dent-claim-reply-draft.png") });
  const draftText = await draftPanel.innerText();
  await record(
    page,
    "dent-draft",
    "Full reply draft + Approve",
    /claims@kessler-dunn/i.test(draftText) &&
      /7 timestamped/i.test(draftText) &&
      /2:38 to 2:43 PM/i.test(draftText) &&
      /photos\.oakmere\.demo/i.test(draftText) &&
      /Happy to discuss/i.test(draftText) &&
      /Dana Reeves/i.test(draftText) &&
      /Approve email/i.test(draftText),
    draftText.slice(0, 60),
  );
  await page.getByTestId("qc-approve-share").click();
  await page.getByTestId("qc-outbox-panel").waitFor();
  const outboxText = await page.getByTestId("qc-outbox-panel").innerText();
  await snapArtifact(page, "qc-demo4-dent-outbox.png");
  await record(
    page,
    "dent-outbox",
    "Approved Jan 21 10:14 AM",
    /Jan 21.*10:14 AM/i.test(outboxText),
    outboxText.slice(0, 50),
  );

  await resetQc(page);
  await ensurePresenter(page);
  await page.getByRole("button", { name: "ERP timeout" }).click();
  await page.getByTestId("qc-gallery").waitFor();
  await page.getByTestId("qc-erp-write").click();
  await page.getByTestId("qc-erp-timeout-banner").waitFor();
  await page.locator("#qc-erp-anchor").scrollIntoViewIfNeeded();
  await snapArtifact(page, "qc-demo4-erp-timeout.png");
  const erpT = await page.getByTestId("qc-erp-timeout-banner").innerText();
  await record(page, "erp-timeout-ui", "Amber ERP timeout", /didn't respond/i.test(erpT), erpT.slice(0, 30));
  await page.getByTestId("qc-erp-retry").click();
  await page.locator("#qc-erp-anchor").scrollIntoViewIfNeeded();
  await snapArtifact(page, "qc-demo4-erp-note.png");
  const erpOk = await page.getByTestId("qc-erp-result").innerText();
  await record(page, "erp-success", "ERP at 2:48 PM", /2:48 PM/i.test(erpOk), erpOk.slice(0, 40));

  await closeGalleryIfOpen(page);

  const card127 = page.getByTestId("qc-job-card-24-127");
  const count127 = await card127.innerText();
  await record(page, "card-24-127-count", "Folder shows 8 photos", /8 photos/.test(count127), count127.slice(0, 40));

  const card129 = page.getByTestId("qc-job-card-24-129");
  const count129 = await card129.innerText();
  await record(page, "card-24-129-count", "Folder 6 photos", /6 photos/.test(count129), count129.slice(0, 40));

  let reeferThumbsOk = true;
  let badThumbSrc = "";
  for (const img of await card129.locator("img").all()) {
    const src = (await img.getAttribute("src")) ?? "";
    if (!/refrigeration-unit/i.test(src)) {
      reeferThumbsOk = false;
      badThumbSrc = src;
      break;
    }
  }
  await record(page, "card-24-129-thumb", "Reefer thumbs only", reeferThumbsOk, badThumbSrc || "ok");

  await page.getByTestId("qc-job-card-24-129").click();
  await page.getByTestId("qc-gallery").waitFor();
  const gallery129Text = await page.getByTestId("qc-gallery").innerText();
  await snapArtifact(page, "qc-demo4-gallery-24-129.png");
  await record(
    page,
    "gallery-24-129-labels",
    "Display case views only",
    /Left end/i.test(gallery129Text) &&
      /Control panel/i.test(gallery129Text) &&
      !/Drawers open/i.test(gallery129Text),
    gallery129Text.slice(0, 80),
  );
  await page.getByTestId("qc-erp-write").click();
  const erp129 = await page.getByTestId("qc-erp-result").innerText();
  await record(
    page,
    "erp-24-129",
    "ERP note for 24-129",
    /JOB_PHOTOS 24-129/.test(erp129) && /COUNT 5/.test(erp129) && /Greer-Lowe/i.test(erp129),
    erp129.slice(0, 60),
  );
  await closeGalleryIfOpen(page);

  await resetQc(page);
  await page.getByTestId("qc-job-card-24-131").click();
  await page.getByTestId("qc-gallery").waitFor();
  await page.getByTestId("qc-thumb-nameplate").first().waitFor();
  const nameplateSrc =
    (await page.getByTestId("qc-thumb-nameplate").first().locator("img").getAttribute("src")) ?? "";
  const drawerSrc =
    (await page.getByTestId("qc-thumb-drawer").first().locator("img").getAttribute("src")) ?? "";
  await snapArtifact(page, "qc-demo4-gallery-labels.png");
  await record(
    page,
    "gallery-cabinet-assets",
    "Cabinet nameplate + drawers photos",
    /cabinet-nameplate/i.test(nameplateSrc) && /cabinet-drawers-open/i.test(drawerSrc),
    `${nameplateSrc} ${drawerSrc}`,
  );
  await closeGalleryIfOpen(page);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile);
  await enterRoute(mobile, "/qc-photos");
  await mobile.waitForFunction(() => {
    const primary = document.querySelector('[data-testid="app-nav-primary"] a');
    return !primary || primary.getBoundingClientRect().width < 2;
  });
  const mobNav = await assertMobileNav(mobile);
  await mobile.getByTestId("qc-phone-frame").waitFor();
  await snapArtifact(mobile, "qc-demo4-mobile-phone.png");
  await record(
    mobile,
    "mobile-390-nav",
    "Phone header: BOTNIST, More, avatar only",
    mobNav.ok,
    mobNav.reason,
  );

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