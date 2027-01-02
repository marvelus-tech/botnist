import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInvoicePairs, buildInitialInvoiceMatchState } from "./fixtures";
import { compareQuoteToInvoice } from "./match";
import { approveMatch, exportPayments, requestCorrection } from "./reducer";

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
  s = approveMatch(s, "pair-b");
  s = exportPayments(s);
  assert.equal(s.erpPaymentStatus, "held");
});

test("correction draft opens for pair C", () => {
  let s = buildInitialInvoiceMatchState();
  s = requestCorrection(s, "pair-c");
  const p = s.pairs.find((x) => x.id === "pair-c");
  assert.ok(p?.correctionDraft);
  assert.match(p.correctionDraft?.subject ?? "", /INV-TP-7712/);
});