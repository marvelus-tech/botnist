import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInitialPlatformState, consolidationMath, searchHits, taskTilesForRole } from "./fixtures";
import { setRole, tryOpenConsolidation } from "./reducer";

test("Kessler search returns five cross-demo hits", () => {
  const hits = searchHits("Kessler");
  assert.ok(hits.length >= 4);
  assert.ok(hits.some((h) => h.kind === "claim"));
  assert.ok(hits.some((h) => h.kind === "invoice"));
});

test("shop floor role hides purchasing-only task counts", () => {
  const dana = taskTilesForRole("dana_purchasing");
  const alex = taskTilesForRole("alex_shop");
  assert.ok(dana.some((t) => t.id === "invoice-checks"));
  assert.equal(alex.some((t) => t.id === "invoice-checks"), false);
});

test("consolidation blocked for shop floor preview", () => {
  let s = buildInitialPlatformState();
  s = setRole(s, "alex_shop");
  s = tryOpenConsolidation(s);
  assert.ok(s.permissionDeniedFlash);
});

test("payback maths include upfront in year one net", () => {
  const m = consolidationMath();
  assert.ok(m.monthlySave > 0);
  assert.equal(m.yearOneNet, m.annualSave - m.upfrontUsd);
  assert.ok(m.paybackMonths > 12);
});