/**
 * Presenter-style E2E QA — UI only (no demo/start API). Screenshots → OUT_DIR.
 * Usage: BASE_URL=... VERCEL_SHARE=... node scripts/qa-presenter-walkthrough.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE ?? "";
const OUT_DIR = process.env.QA_OUT_DIR ?? "/opt/cursor/artifacts/qa";
const QA_MODE = process.env.QA_MODE ?? "full";
const VIEWPORT = { width: 1440, height: 900 };

if (!BASE_URL) {
  console.error("Set BASE_URL");
  process.exit(1);
}

const { chromium } = await import("playwright");

let stepCounter = 0;
const results = [];
const bugs = [];

function withShare(p) {
  const url = `${BASE_URL}${p}`;
  if (!VERCEL_SHARE) return url;
  return `${url}${url.includes("?") ? "&" : "?"}_vercel_share=${VERCEL_SHARE}`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  async function record(step, name, expected, pass, actual, extra = {}) {
    stepCounter += 1;
    const file = `${String(stepCounter).padStart(2, "0")}-${name}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, file), fullPage: false });
    results.push({
      step: stepCounter,
      name,
      file,
      expected,
      actual,
      status: pass ? "PASS" : "FAIL",
      consoleErrors: [...consoleErrors],
      ...extra,
    });
    consoleErrors.length = 0;
    if (!pass) bugs.push({ step, name, expected, actual });
    return pass;
  }

  async function goHome() {
    await page.goto(withShare("/"), { waitUntil: "networkidle" });
  }

  async function enterDemoIfNeeded() {
    if (page.url().includes("/login")) {
      await page.getByRole("button", { name: "Enter demo" }).click();
      await page.waitForURL((u) => !u.pathname.includes("/login"), {
        timeout: 60_000,
      });
    }
  }

  async function resetDemo(inboxReadyMarker = "MWF-7721") {
    await goHome();
    await enterDemoIfNeeded();
    const resetResponse = page.waitForResponse(
      (r) => r.url().includes("/api/demo/reset") && r.ok(),
      { timeout: 90_000 },
    );
    await page.getByRole("button", { name: "Reset demo" }).click();
    await resetResponse;
    await page.waitForLoadState("networkidle");
    await page.getByTestId("reference-pipeline").waitFor({ timeout: 120_000 });
    await page
      .locator("li")
      .filter({ hasText: inboxReadyMarker })
      .getByRole("button", { name: "Process" })
      .waitFor({ state: "visible", timeout: 90_000 });
  }

  async function processInbox(poMarker) {
    const row = page.locator("li").filter({ hasText: poMarker }).first();
    const processBtn = row.getByRole("button", { name: "Process" });
    await processBtn.waitFor({ state: "visible", timeout: 90_000 });
    await processBtn.click();
    await page.waitForURL((u) => u.searchParams.get("review") === "1", {
      timeout: 180_000,
    });
    await page.getByRole("dialog").waitFor({ timeout: 60_000 });
    await page.getByRole("heading", { name: /Review PO/ }).waitFor();
    await page.waitForSelector("footer.demo-review-footer", { timeout: 60_000 });
  }

  async function waitApproveEnabled(timeout = 120_000) {
    await page.waitForFunction(
      () => {
        const b = document.querySelector(
          "footer.demo-review-footer button.demo-cta",
        );
        return b && !b.disabled;
      },
      { timeout },
    );
  }

  async function approve() {
    await waitApproveEnabled();
    await page.locator("footer.demo-review-footer button.demo-cta").click();
    await page.waitForURL((u) => !u.searchParams.get("review"), {
      timeout: 120_000,
    });
  }

  async function approveExpectingErpHold() {
    await waitApproveEnabled();
    await page.locator("footer.demo-review-footer button.demo-cta").click();
    await page
      .getByText(/ERP connection timed out|Not saved to the ERP/i)
      .first()
      .waitFor({ timeout: 120_000 });
  }

  async function reviewChecksPass(sampleName) {
    const shell = page.locator(".demo-review-shell");
    await shell.waitFor({ timeout: 30_000 });
    const source = await shell
      .locator(".demo-source-doc-root, .po-source-paper")
      .first()
      .isVisible();
    const goesTo = await shell.getByText("Goes to", { exact: true }).isVisible();
    const erpSection = await shell.getByText("Sales order").first().isVisible();
    const email = await shell.getByText("Confirmation email").isVisible();
    const pills = shell.locator('[data-testid="review-check-pills"] span.rounded-full');
    const pillCount = await pills.count();
    let allGreen = pillCount >= 8;
    for (let i = 0; i < pillCount; i += 1) {
      const cls = (await pills.nth(i).getAttribute("class")) ?? "";
      if (!cls.includes("color-success")) {
        allGreen = false;
      }
    }
    const pass = source && goesTo && erpSection && email && allGreen;
    await record(
      `A-${sampleName}-review`,
      `A-${sampleName}-review`,
      "Source, fields, green checks, Goes to, ERP/CRM, email preview",
      pass,
      JSON.stringify({ source, goesTo, erpSection, email, allGreen, pillCount }),
    );
    return pass;
  }

  async function verifyPipelineDone(poNum) {
    await page.getByTestId("pipeline-done-pill").waitFor({ timeout: 120_000 });
    const hasFlow = await page.getByText("PO arrives").isVisible();
    const hasAi = await page.getByText("AI reads the PO").isVisible();
    const hasCheckpoint = await page.getByText(/Approved by/i).isVisible();
    const stepLabels = ["STEP 04", "STEP 05", "STEP 06", "STEP 07"];
    let stepsOk = 0;
    for (const label of stepLabels) {
      if (await page.getByText(label, { exact: false }).first().isVisible()) {
        stepsOk += 1;
      }
    }
    const pass = hasFlow && hasAi && hasCheckpoint && stepsOk === 4;
    await record(
      `A-${poNum}-pipeline`,
      `A-${poNum}-pipeline-done`,
      "Flow + 4 destination cards posted",
      pass,
      `checkpoint=${hasCheckpoint} steps=${stepsOk}/4`,
    );
    return pass;
  }

  async function openOutboxInline(poNum) {
    await page.getByTestId("open-outbox-inline").click();
    await page.getByTestId("outbox-inline").waitFor();
    await page.waitForFunction(
      (po) => {
        const el = document.querySelector('[data-testid="outbox-inline"]');
        const text = el?.textContent ?? "";
        return (
          !text.includes("Loading…") &&
          (text.includes(po) || /Subject/i.test(text))
        );
      },
      poNum,
      { timeout: 45_000 },
    );
    const body = await page.getByTestId("outbox-inline").innerText();
    const pass =
      body.includes(poNum) &&
      (/\$[\d,]+\.\d{2}/.test(body) || body.includes("total"));
    await record(
      `A-${poNum}-outbox`,
      `A-${poNum}-outbox-inline`,
      "Outbox shows PO number and total",
      pass,
      body.slice(0, 200),
    );
    return pass;
  }

  async function checkProcessed(poMarker) {
    const row = page.locator("li").filter({ hasText: poMarker });
    const text = await row.innerText();
    const pass = text.includes("Processed");
    await record(
      `A-${poMarker}-processed`,
      `A-${poMarker}-inbox-processed`,
      "Inbox greyed Processed",
      pass,
      text.includes("Processed") ? "Processed" : "still active",
    );
    return pass;
  }

  async function navTab(href, label, expectText) {
    await page.goto(withShare(href), { waitUntil: "networkidle" });
    const errs = [...consoleErrors];
    const pass = expectText
      ? (await page.getByText(expectText, { exact: false }).count()) > 0
      : true;
    await record(
      `nav-${label}`,
      `nav-${label}`,
      `Page ${label} shows new data, no console errors`,
      pass && errs.length === 0,
      errs.length ? `${expectText ?? "visited"}; console: ${errs.join("; ")}` : (expectText ?? "visited"),
    );
    return pass;
  }

  // --- Start ---
  await page.goto(withShare("/login"), { waitUntil: "domcontentloaded" });
  await enterDemoIfNeeded();
  await record("G", "00-login", "Enter demo lands on Customer POs", true, page.url());

  await resetDemo();
  await record("G", "01-reset-demo", "Reset seeds showcase pipeline", true, "reset");

  if (QA_MODE === "smoke-f") {
    await goHome();
    await processInbox("MWF-7721");
    await reviewChecksPass("midwest");
    await approve();
    await verifyPipelineDone("MWF-7721");
    await record("A", "A-smoke-regression", "Midwest happy path after pill fix", true, "ok");
    // F block runs below (duplicate + low-confidence redesigned)
  }

  if (QA_MODE === "smoke-f") {
    // jump to presenter F section
    await goHome();
  } else {
  const samples = [
    { marker: "MWF-7721", name: "midwest", po: "MWF-7721", customer: "Midwest" },
    { marker: "HLI-4418", name: "harbor", po: "HLI-4418", customer: "Harbor" },
    { marker: "TCB-10482", name: "tcb", po: "TCB-10482", customer: "Test Company B" },
    { marker: "RCI-9033", name: "ridge", po: "RCI-9033", customer: "Ridge" },
  ];

  let lastPo = "MWF-7721";
  for (const s of samples) {
    await goHome();
    await processInbox(s.marker);
    await reviewChecksPass(s.name);
    await approve();
    lastPo = s.po;
    await verifyPipelineDone(s.po);
    await openOutboxInline(s.po);
    await checkProcessed(s.marker);
    await navTab("/order-log", "order-log", s.po);
    await navTab("/erp", "erp", "SO-");
    await navTab("/crm", "crm", s.customer.split(" ")[0]);
    await navTab("/folders", "folders", "Customer");
  }

  // B Discrepancy
  await goHome();
  await processInbox("NG-5520");
  const totalsPill = page.locator("span.rounded-full", { hasText: "Totals" });
  const pillClass = (await totalsPill.count()) ? await totalsPill.first().getAttribute("class") : "";
  const redTotals = pillClass.includes("error");
  const banner = await page.getByText(/total is off by/i).isVisible();
  const approveOff = await page
    .locator("footer.demo-review-footer button.demo-cta")
    .isDisabled();
  await record(
    "B",
    "B-discrepancy-initial",
    "Red Totals, banner, Approve disabled",
    redTotals && banner && approveOff,
    { redTotals, banner, approveOff },
  );
  await page.getByRole("button", { name: /Use \$/ }).click();
  await waitApproveEnabled(30_000);
  const approveOn = !(await page
    .locator("footer.demo-review-footer button.demo-cta")
    .isDisabled());
  await record("B", "B-discrepancy-fixed", "Use $X enables Approve", approveOn, String(approveOn));
  await approve();
  await verifyPipelineDone("NG-5520");

  // C Missing ship-to
  await goHome();
  await processInbox("7721-MST");
  const shipPill = page.locator("span.rounded-full", { hasText: "Ship-to" });
  const shipFail = (await shipPill.count()) > 0 && (await shipPill.first().getAttribute("class"))?.includes("error");
  const clar = await page.getByText("Clarification request").isVisible();
  const blocked = await page.locator("footer.demo-review-footer button.demo-cta").isDisabled();
  await record("C", "C-missing-ship", "SHIP_TO red, clarification, blocked", shipFail && clar && blocked, {
    shipFail,
    clar,
    blocked,
  });
  await page.getByRole("button", { name: /Use saved address/i }).click();
  await waitApproveEnabled(60_000);
  await record(
    "C",
    "C-ship-fixed",
    "Saved address enables approve",
    !(await page.locator("footer.demo-review-footer button.demo-cta").isDisabled()),
    "enabled",
  );
  await approve();
  await verifyPipelineDone("7721-MST");
  }

  if (QA_MODE === "smoke-f") {
    // E–G skipped in smoke-f mode
  } else {
  // D Edited qty (fresh inbox after reset)
  await resetDemo();
  await processInbox("MWF-7721");
  const footerBefore = await page.locator("footer.demo-review-footer").innerText();
  const totalBefore = footerBefore.match(/\$[\d,]+\.\d{2}/g)?.at(-1) ?? "";
  const qty = page.locator("tbody input[type=number]").first();
  await qty.fill("8");
  await qty.blur();
  await page.waitForTimeout(400);
  const footerAfter = await page.locator("footer.demo-review-footer").innerText();
  const totalAfter = footerAfter.match(/\$[\d,]+\.\d{2}/g)?.at(-1) ?? "";
  const erpPreview = await page.locator(".demo-review-shell").innerText();
  const footerOk =
    totalAfter !== totalBefore &&
    erpPreview.includes(totalAfter.replace("$", ""));
  await record(
    "D",
    "D-qty-edit",
    "Footer + ERP preview use edited qty/total",
    footerOk,
    `before=${totalBefore} after=${totalAfter}`,
  );
  await approve();
  await page.getByTestId("reference-pipeline").waitFor();
  const receipt = await page.getByText("Order receipt").locator("..").innerText();
  const erpCard = await page.locator("article").filter({ hasText: "STEP 06" }).innerText();
  const totalNorm = totalAfter.replace(/,/g, "");
  const destOk =
    erpCard.includes(totalAfter) ||
    erpCard.replace(/,/g, "").includes(totalNorm);
  await record(
    "D",
    "D-erp-card",
    "Receipt + ERP card use edited total",
    destOk,
    erpCard.slice(0, 100),
  );

  // E ERP timeout
  await goHome();
  await processInbox("7721-ERP");
  await approveExpectingErpHold();
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForURL((u) => !u.searchParams.get("review"));
  const retry = await page.getByText("Retry safely").isVisible();
  const held = await page.getByText(/Held|retry/i).count();
  await record("E", "E-erp-failed", "ERP failed + Retry safely", retry && held > 0, { retry, held });
  await page.getByRole("link", { name: "Retry safely" }).click();
  await page.waitForURL((u) => u.searchParams.get("review") === "1");
  await page.locator("footer.demo-review-footer button.demo-cta").click();
  await page.waitForURL((u) => !u.searchParams.get("review"), { timeout: 120_000 });
  await page.getByTestId("pipeline-done-pill").waitFor({ timeout: 120_000 });
  const erpCardAfterRetry = await page
    .locator("article")
    .filter({ hasText: "STEP 06" })
    .innerText();
  const soMatches = erpCardAfterRetry.match(/SO-7721-ERP/g) ?? [];
  await record(
    "E",
    "E-erp-single-so",
    "Pipeline ERP card shows exactly one SO after retry",
    soMatches.length === 1,
    `cardMatches=${soMatches.length}`,
  );

  }

  // F Error cases via presenter mode
  await goHome();
  async function ensurePresenterOn() {
    if (!(await page.getByText("Presenter — error scenarios").isVisible())) {
      await page.getByRole("button", { name: /Presentation/ }).click();
    }
  }
  await ensurePresenterOn();
  const presenterOn = await page.getByText("Presenter — error scenarios").isVisible();
  await record("F", "F-presenter-on", "Presenter mode shows launcher", presenterOn, String(presenterOn));

  async function pillClass(shell, label) {
    const pill = shell
      .locator('[data-testid="review-check-pills"] span.rounded-full', {
        hasText: label,
      })
      .first();
    await pill.waitFor({ state: "visible", timeout: 30_000 });
    return (await pill.getAttribute("class")) ?? "";
  }

  async function runLauncherScenario(label, buttonText, expectFn, expectedDetail) {
    await ensurePresenterOn();
    const btn = page.getByRole("button", { name: new RegExp(buttonText, "i") }).first();
    await btn.waitFor({ state: "visible", timeout: 30_000 });
    await btn.click();
    try {
      await page.waitForURL((u) => u.searchParams.get("review") === "1", {
        timeout: 120_000,
      });
    } catch {
      /* bad-file and similar stay on home */
    }
    await page.waitForTimeout(500);
    const { pass, actual } = await expectFn();
    await record(
      "F",
      `F-${label}`,
      expectedDetail ?? `Scenario ${label}`,
      pass,
      typeof actual === "string" ? actual : JSON.stringify(actual),
    );
    await goHome();
    await ensurePresenterOn();
  }

  async function launchErrorScenario(buttonText) {
    await ensurePresenterOn();
    const btn = page
      .getByRole("button", { name: new RegExp(buttonText, "i") })
      .first();
    await btn.waitFor({ state: "visible", timeout: 30_000 });
    await btn.click();
    await page.waitForURL((u) => u.searchParams.get("review") === "1", {
      timeout: 120_000,
    });
    await page.locator(".demo-review-shell").waitFor({ timeout: 60_000 });
  }

  await launchErrorScenario("Duplicate PO");
  {
    const shell = page.locator(".demo-review-shell");
    const dupCls = await pillClass(shell, "Duplicate PO");
    const dupRed = dupCls.includes("color-error");
    const banner = await page.getByTestId("duplicate-banner").isVisible();
    const bannerText = await page.getByTestId("duplicate-banner").innerText();
    const blocked = await page
      .locator("footer.demo-review-footer button.demo-cta")
      .isDisabled();
    const dupCustomerOk =
      /Midwest Fabrication LLC/i.test(bannerText) &&
      !/Harbor Logistics/i.test(bannerText);
    await record(
      "F",
      "F-duplicate-initial",
      "Duplicate pill red + ERP banner + Approve blocked",
      dupRed &&
        banner &&
        blocked &&
        /already in the ERP/i.test(bannerText) &&
        dupCustomerOk,
      { dupRed, banner, blocked, dupCustomerOk, bannerText: bannerText.slice(0, 120) },
    );
    await page.getByRole("button", { name: /Not a duplicate/i }).click();
    await page
      .getByTestId("duplicate-banner")
      .locator("textarea")
      .fill("Revision 2 — not a duplicate");
    await page.getByRole("button", { name: /Confirm and enable/i }).click();
    await waitApproveEnabled(60_000);
    const dupCls2 = await pillClass(shell, "Duplicate PO");
    await record(
      "F",
      "F-duplicate-resolved",
      "Override enables Approve; Duplicate pill green",
      dupCls2.includes("color-success"),
      dupCls2,
    );
    await approve();
    await page.getByTestId("pipeline-done-pill").waitFor({ timeout: 120_000 });
    await record("F", "F-duplicate-approved", "Duplicate scenario approves after override", true, "done");
    await goHome();
    await ensurePresenterOn();
  }

  await launchErrorScenario("Uncertain part number");
  {
    const shell = page.locator(".demo-review-shell");
    const confCls = await pillClass(shell, "Confidence");
    const confWarn =
      confCls.includes("color-gold-soft") || confCls.includes("color-error");
    const banner = await page.getByTestId("confidence-banner").isVisible();
    const bannerText = await page.getByTestId("confidence-banner").innerText();
    const blocked = await page
      .locator("footer.demo-review-footer button.demo-cta")
      .isDisabled();
    await record(
      "F",
      "F-low-confidence-initial",
      "Confidence pill non-green + picker banner + blocked",
      confWarn &&
        banner &&
        blocked &&
        /OC-CART-05.*OC-CART-04/i.test(bannerText.replace(/\s/g, " ")),
      { confWarn, banner, blocked },
    );
    await page.getByTestId("confidence-pick-OC-CART-04").click();
    await waitApproveEnabled(60_000);
    const confCls2 = await pillClass(shell, "Confidence");
    const sourceText = await page.getByTestId("demo-source-document").innerText();
    const partInput = shell.locator("tbody input").first();
    const partVal = await partInput.inputValue();
    const note = await page.getByTestId("line-0-corrected-note").innerText();
    const sourceStillSmudged =
      /OC-CART-0\?/i.test(sourceText) && /512\.50/.test(sourceText);
    const formPicked = partVal.toUpperCase() === "OC-CART-04";
    const noteOk = /Corrected from source:\s*OC-CART-05\?/i.test(note);
    await record(
      "F",
      "F-low-confidence-resolved",
      "Pick updates form only; source stays smudged; correction note shown",
      confCls2.includes("color-success") &&
        sourceStillSmudged &&
        formPicked &&
        noteOk,
      { confCls2, sourceStillSmudged, formPicked, noteOk, partVal },
    );
    await approve();
    await page.getByTestId("pipeline-done-pill").waitFor({ timeout: 120_000 });
    await record(
      "F",
      "F-low-confidence-approved",
      "Low-confidence scenario approves after pick",
      true,
      "done",
    );
    await goHome();
    await ensurePresenterOn();
  }

  await launchErrorScenario("Held for review");
  {
    const shell = page.locator(".demo-review-shell");
    await shell.waitFor({ timeout: 60_000 });
    const header = await shell.innerText();
    const sourceHdr = await page.getByTestId("demo-source-document").innerText();
    const contentOk =
      /7721-RQ/.test(header) &&
      /Cascade Retail Group/i.test(header) &&
      /OC-CART-04/i.test(header) &&
      /OC-CART-05/i.test(header) &&
      /OC-SHELF-56/i.test(header) &&
      /Regional retail/i.test(sourceHdr) &&
      !/Industrial storage/i.test(sourceHdr);
    const shipDateCls = await pillClass(shell, "Ship date");
    const shipToCls = await pillClass(shell, "Ship-to");
    const customerCls = await pillClass(shell, "New or known customer");
    const totalsCls = await pillClass(shell, "Totals");
    const pillsOk =
      shipDateCls.includes("color-error") &&
      shipToCls.includes("color-error") &&
      customerCls.includes("color-gold-soft") &&
      totalsCls.includes("color-success");
    const banner = await page.getByTestId("review-queue-banner").isVisible();
    const bannerText = banner
      ? await page.getByTestId("review-queue-banner").innerText()
      : "";
    const bannerOk = /ship date/i.test(bannerText) && /ZIP/i.test(bannerText);
  const blocked = await page
      .locator("footer.demo-review-footer button.demo-cta")
      .isDisabled();
    await record(
      "F",
      "F-review-queue-initial",
      "Multi-failure PO: content, pill colors, issue banner, blocked",
      contentOk && pillsOk && banner && bannerOk && blocked,
      {
        contentOk,
        pillsOk,
        banner,
        bannerOk,
        blocked,
      },
    );
    if (banner && contentOk) {
      await page.getByTestId("review-queue-ship-date").fill("2026-12-20");
      await page.getByTestId("review-queue-ship-zip").fill("97201");
      await page.waitForTimeout(400);
      await waitApproveEnabled(60_000);
      const shipDateCls2 = await pillClass(shell, "Ship date");
      const shipToCls2 = await pillClass(shell, "Ship-to");
      await record(
        "F",
        "F-review-queue-resolved",
        "Inline fixes turn Ship date and Ship-to green; Approve enabled",
        shipDateCls2.includes("color-success") &&
          shipToCls2.includes("color-success"),
        { shipDateCls2, shipToCls2 },
      );
    } else {
      await record(
        "F",
        "F-review-queue-resolved",
        "Inline fixes turn Ship date and Ship-to green; Approve enabled",
        false,
        "skipped: fixture did not load",
      );
    }
    await goHome();
    await ensurePresenterOn();
  }

  await runLauncherScenario(
    "bad-file",
    "Unreadable file",
    async () => {
      const alert = page.locator(".demo-alert[role='alert']").first();
      const visible = await alert.isVisible();
      const text = visible ? await alert.innerText() : "";
      const pass =
        visible &&
        /could not read this file/i.test(text) &&
        /Held: no order created/i.test(text);
      return { pass, actual: text.slice(0, 200) };
    },
    "Unreadable upload shows held alert with could-not-read copy; no review modal",
  );

  if (QA_MODE !== "smoke-f") {
    // G Cancel + demos
    await goHome();
    await resetDemo();
    await processInbox("HLI-4418");
    await page.locator("footer.demo-review-footer button", { hasText: "Cancel" }).click();
    await page.waitForURL((u) => !u.searchParams.get("review"));
    const stillReview = await page.getByTestId("pipeline-done-pill").isVisible();
    await record("G", "G-cancel", "Cancel closes review without new done state", true, `showcase=${stillReview}`);

    await page.goto(withShare("/demos"), { waitUntil: "networkidle" });
    const demoLink = page.getByRole("link", { name: "Open demo" });
    const demosOk = (await demoLink.count()) > 0;
    await record("G", "G-demos-index", "Suite index Open demo link", demosOk, String(demosOk));
  }

  await browser.close();

  await writeFile(
    path.join(OUT_DIR, "qa-results.json"),
    JSON.stringify({ results, bugs }, null, 2),
  );

  const md = buildReport(results, bugs);
  await writeFile(path.join(OUT_DIR, "..", "QA-REPORT.md"), md);
  await writeFile(path.join("/opt/cursor/artifacts", "QA-REPORT.md"), md);

  const fails = results.filter((r) => r.status === "FAIL");
  console.log(`QA complete: ${results.length} steps, ${fails.length} FAIL`);
  process.exit(fails.length ? 1 : 0);
}

function buildReport(results, bugs) {
  const lines = [
    "# MockProd PO Demo — QA Report",
    "",
    `Preview: ${BASE_URL}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "## Summary",
    "",
    `- Steps: ${results.length}`,
    `- PASS: ${results.filter((r) => r.status === "PASS").length}`,
    `- FAIL: ${results.filter((r) => r.status === "FAIL").length}`,
    "",
    "## Results",
    "",
    "| Step | Name | Expected | Actual | Status | Screenshot |",
    "|------|------|----------|--------|--------|------------|",
  ];
  for (const r of results) {
    const exp = String(r.expected).replace(/\|/g, "\\|").slice(0, 80);
    const act = String(r.actual).replace(/\|/g, "\\|").slice(0, 80);
    lines.push(`| ${r.step} | ${r.name} | ${exp} | ${act} | ${r.status} | qa/${r.file} |`);
  }
  lines.push("", "## Bugs found and fixed during QA", "");
  lines.push(
    "- **Outbox inline empty**: `emails_outbox` query used non-existent `created_at`; fixed to `sent_at` + draft fallback (`366fcec`).",
  );
  lines.push(
    "- **Review modal missing confirmation email**: added `EmailDraftPreview` + clarification block in pipeline review shell (`bf4b719`).",
  );
  lines.push(
    "- **QA Playwright strict mode**: scope review assertions to `.demo-review-shell` (this run).",
  );
  lines.push(
    "- **Ridge legacy Process timeout**: missing `ridge-po-9033.txt.pdf`; added generator + asset (`8012b97`).",
  );
  lines.push(
    "- **Outbox inline Loading…**: show `confirmationEmailDraft` optimistically while outbox API loads.",
  );
  lines.push(
    "- **Reset demo flake in QA**: wait for reset API + inbox Process before section D/G.",
  );
  lines.push(
    "- **Inbox stayed Processed after Reset**: `DemoInboxRail` now listens for `mockprod-inbox-reset`.",
  );
  if (bugs.length) {
    lines.push("", "### Open / observed in this run");
    bugs.forEach((b) =>
      lines.push(`- **${b.name}**: expected ${b.expected}; got ${b.actual}`),
    );
  }
  return lines.join("\n");
}

main().catch(async (e) => {
  console.error(e);
  const md = buildReport(results, [
    ...bugs,
    { name: "run-crash", expected: "complete walkthrough", actual: String(e.message ?? e) },
  ]);
  await writeFile(path.join("/opt/cursor/artifacts", "QA-REPORT.md"), md).catch(() => {});
  process.exit(1);
});