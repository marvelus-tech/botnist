import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildInitialPlatformState,
  consolidationMath,
  LICENSE_AFTER,
  LICENSE_BEFORE,
  sortedApprovalAudit,
  sumLicenseMonthly,
  taskTilesForRole,
} from "./fixtures";
import { searchHitsForRole } from "./search-index";
import { setRole, setSearchQuery, tryOpenConsolidation } from "./reducer";

test("Kessler search uses demo 4 job data and omits supplier invoice", () => {
  const hits = searchHitsForRole("Kessler", "dana_purchasing");
  assert.ok(hits.length >= 3);
  assert.equal(hits.some((h) => h.kind === "claim"), false);
  assert.equal(hits.some((h) => h.kind === "invoice"), false);
  assert.ok(hits.some((h) => h.id === "kessler-job" && h.title.includes("24-127")));
});

test("shop floor search hides invoices", () => {
  const hits = searchHitsForRole("Kessler", "luis_shop");
  assert.equal(hits.some((h) => h.kind === "invoice"), false);
  assert.ok(hits.some((h) => h.id === "kessler-qc"));
});

test("shop floor invoice query shows access path in reducer", () => {
  let s = buildInitialPlatformState();
  s = setRole(s, "luis_shop");
  s = setSearchQuery(s, "invoice");
  assert.ok(s.invoiceAccessDenied);
});

test("shop floor role hides AP tasks and gets QC tiles", () => {
  const dana = taskTilesForRole("dana_purchasing");
  const luis = taskTilesForRole("luis_shop");
  assert.ok(dana.some((t) => t.id === "invoice-checks"));
  assert.equal(luis.some((t) => t.id === "invoice-checks"), false);
  assert.ok(luis.some((t) => t.id === "qc-due"));
  assert.ok(luis.some((t) => t.id === "jobs-ship"));
});

test("consolidation blocked for shop floor preview", () => {
  let s = buildInitialPlatformState();
  s = setRole(s, "luis_shop");
  s = tryOpenConsolidation(s);
  assert.ok(s.permissionDeniedFlash);
});

test("approval trail sorts 1:15 PM before 2:48 PM", () => {
  const rows = sortedApprovalAudit();
  const jordan = rows.find((r) => r.id === "a6")!;
  const danaLate = rows.find((r) => r.id === "a5")!;
  assert.ok(jordan.sortKey < danaLate.sortKey);
});

test("consolidation maths derive from licence rows", () => {
  const m = consolidationMath();
  assert.equal(m.before, sumLicenseMonthly(LICENSE_BEFORE));
  assert.equal(m.after, sumLicenseMonthly(LICENSE_AFTER));
  assert.equal(m.monthlySave, m.before - m.after);
  assert.equal(m.annualSave, m.monthlySave * 12);
  assert.equal(m.yearOneNet, m.annualSave - m.upfrontUsd);
  assert.equal(m.paybackMonths, Math.ceil(m.upfrontUsd / m.monthlySave));
  const erpAfter = LICENSE_AFTER.find((r) => r.tool.includes("Global Shop"))!;
  assert.equal(erpAfter.disposition, "reduced");
  assert.match(erpAfter.seats, /6 seats/);
});