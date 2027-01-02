import assert from "node:assert/strict";
import { test } from "node:test";
import { auditStatsFromRows, buildAuditRows } from "./audit-seed";
import { erpExportSummary } from "./export-eligibility";
import { paymentsExportBlocked } from "./banners";
import { buildInvoicePairs, buildInitialInvoiceMatchState } from "./fixtures";
import { formatAuditDelta } from "./format-money";
import { compareQuoteToInvoice } from "./match";
import { approveCorrectionEmail, exportPayments, requestCorrection } from "./reducer";
import { applyInvoiceScenario } from "./scenarios";
import { supplierApEmail } from "./suppliers";

test("pair B finds $390 overcharge on upright frames", () => {
  const b = buildInvoicePairs().find((p) => p.id === "pair-b")!;
  assert.equal(b.summary.issueCount, 1);
  assert.equal(b.summary.totalDeltaUsd, 390);
  const row = b.summary.rows.find((r) => r.skuKey === "GL-UP-16");
  assert.equal(row?.status, "overcharge");
});

test("pair C flags not on quote and short ship", () => {
  const c = buildInvoicePairs().find((p) => p.id === "pair-c")!;
  assert.ok(c.summary.rows.some((r) => r.status === "not_on_quote"));
  assert.ok(c.summary.rows.some((r) => r.status === "short_ship"));
});

test("pair A is fully matched", () => {
  const pairs = buildInvoicePairs();
  const a = pairs.find((p) => p.id === "pair-a")!;
  const summary = compareQuoteToInvoice(a.quote, a.invoice);
  assert.equal(summary.allMatched, true);
});

test("export blocked while exceptions remain", () => {
  let s = buildInitialInvoiceMatchState();
  s = exportPayments(s);
  assert.equal(s.erpPaymentStatus, "held");
});

test("erp timeout scenario allows partial export copy", () => {
  const s = applyInvoiceScenario("erp-timeout");
  assert.match(erpExportSummary(s), /1 cleared invoice/i);
  assert.equal(paymentsExportBlocked(s), false);
});

test("audit overcharge totals are consistent", () => {
  const rows = buildAuditRows(buildInvoicePairs());
  assert.equal(rows.length, 40);
  const stats = auditStatsFromRows(rows);
  assert.equal(stats.overchargeCount, 5);
  assert.equal(stats.overchargeTotalUsd, 603);
  assert.equal(stats.matched, 31);
});

test("correction draft opens for pair C", () => {
  let s = buildInitialInvoiceMatchState();
  s = requestCorrection(s, "pair-c");
  const p = s.pairs.find((x) => x.id === "pair-c");
  assert.ok(p?.correctionDraft);
  assert.match(p.correctionDraft?.subject ?? "", /INV-TP-7712/);
  assert.equal(p.correctionDraft?.to, "ap@tessaro-precision.example");
  const body = p.correctionDraft?.bodyHtml ?? "";
  assert.match(body, /Hello Tessaro accounts team/);
  assert.match(body, /quote Rev 2, approved Jan 5, 2027/);
  assert.match(body, /TS-PUMP-1/);
  assert.match(body, /TS-VISE-6/);
  assert.match(body, /Purchasing, Oakmere Industrial/);
  assert.doesNotMatch(body, /Accounts payable/i);
});

test("outbox includes subject preview for pair C correction", () => {
  let s = buildInitialInvoiceMatchState();
  s = requestCorrection(s, "pair-c");
  s = approveCorrectionEmail(s, "pair-c");
  assert.equal(s.outbox.length, 1);
  assert.match(s.outbox[0]!.subject, /INV-TP-7712 vs PO-2219/);
  assert.match(s.outbox[0]!.previewLine, /TS-PUMP-1/);
  assert.match(s.outbox[0]!.previewLine, /TS-VISE-6/);
});

test("audit Tessaro delta matches pair comparison", () => {
  const pairs = buildInvoicePairs();
  const c = pairs.find((p) => p.id === "pair-c")!;
  assert.equal(c.summary.totalDeltaUsd, -505);
  const row = buildAuditRows(pairs).find((r) => r.invoiceNumber === "INV-TP-7712");
  assert.equal(row?.deltaUsd, -505);
  assert.match(formatAuditDelta(-505, "exception"), /505\.00 under/);
});


test("after correction email approved pair waits on supplier", () => {
  let s = buildInitialInvoiceMatchState();
  s = requestCorrection(s, "pair-c");
  s = approveCorrectionEmail(s, "pair-c");
  const p = s.pairs.find((x) => x.id === "pair-c");
  assert.equal(p?.resolution, "waiting_on_corrected_invoice");
});

test("supplier AP emails are stable", () => {
  assert.equal(supplierApEmail("Tessaro Precision Machining"), "ap@tessaro-precision.example");
});