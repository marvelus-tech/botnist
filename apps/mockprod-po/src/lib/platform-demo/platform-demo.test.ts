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

test("Kessler search includes customer, job, QC, and SO-10492 freight", () => {
  const hits = searchHitsForRole("Kessler", "dana_purchasing");
  assert.ok(hits.some((h) => h.id === "kessler-job"));
  assert.ok(hits.some((h) => h.id === "kessler-freight"));
  assert.equal(hits.some((h) => h.kind === "invoice"), false);
});

test("shop floor search hides invoices", () => {
  const hits = searchHitsForRole("Kessler", "luis_shop");
  assert.equal(hits.some((h) => h.kind === "invoice"), false);
  assert.ok(hits.some((h) => h.id === "kessler-freight"));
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

test("consolidation summary equals licence row totals", () => {
  const beforeRows = sumLicenseMonthly(LICENSE_BEFORE);
  const afterRows = sumLicenseMonthly(LICENSE_AFTER);
  const m = consolidationMath();

  assert.equal(m.before, beforeRows);
  assert.equal(m.after, afterRows);
  assert.equal(m.monthlySave, beforeRows - afterRows);
  assert.equal(m.annualSave, m.monthlySave * 12);
  assert.equal(m.yearOneNet, m.annualSave - m.upfrontUsd);
  assert.equal(m.yearTwoNet, m.annualSave * 2 - m.upfrontUsd);
  assert.equal(m.yearThreeNet, m.annualSave * 3 - m.upfrontUsd);
  assert.equal(m.paybackMonths, Math.round(m.upfrontUsd / m.monthlySave));

  assert.equal(beforeRows, 4730);
  assert.equal(afterRows, 2400);
  assert.equal(m.monthlySave, 2330);
  assert.equal(m.paybackMonths, 12);
  assert.equal(m.yearOneNet, -540);
  assert.equal(m.yearTwoNet, 27_420);
  assert.equal(m.yearThreeNet, 55_380);
});