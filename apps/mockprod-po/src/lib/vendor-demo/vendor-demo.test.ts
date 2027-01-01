import assert from "node:assert/strict";
import test from "node:test";
import { buildInitialVendorDemoState } from "@/lib/vendor-demo/fixtures";
import { approveFollowUp, selectOrder } from "@/lib/vendor-demo/reducer";
import { applyVendorScenario } from "@/lib/vendor-demo/scenarios";

test("baseline summary matches header pills", () => {
  const s = buildInitialVendorDemoState();
  assert.equal(s.summary.confirmed, 2);
  assert.equal(s.summary.waiting, 1);
  assert.equal(s.summary.needsReview, 1);
  assert.equal(s.summary.quiet, 1);
  assert.ok(s.orders.some((o) => o.vendorId === "brackwell"));
  assert.ok(s.orders.some((o) => o.poNumber === "PO-45208" && o.status === "quiet"));
});

test("follow-up approve marks followed up", () => {
  let s = buildInitialVendorDemoState();
  const quiet = s.orders.find((o) => o.poNumber === "PO-45208")!;
  s = selectOrder(s, quiet.id);
  s = approveFollowUp(s);
  const row = s.orders.find((o) => o.id === quiet.id)!;
  assert.equal(row.status, "followed_up");
  assert.ok(row.followedUpAt);
});

test("wrong PO scenario flags review banner", () => {
  const s = applyVendorScenario("wrong-po-match");
  const calder = s.orders.find((o) => o.poNumber === "PO-45207")!;
  assert.ok(calder.reviewIssues.includes("wrong_po_match"));
});