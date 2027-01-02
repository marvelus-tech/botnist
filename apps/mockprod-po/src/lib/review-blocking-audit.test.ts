import assert from "node:assert/strict";
import test from "node:test";
import {
  auditErrorScenarioBlockingVisibility,
  blockingHasVisibleNonPass,
  chipsForErrorScenario,
  visibleReviewChips,
} from "@/lib/review-check-pills";
import { approvalBlocked } from "@/lib/validation";

const ERROR_SCENARIOS = [
  "missing-ship-to",
  "low-confidence",
  "duplicate-po",
  "total-discrepancy",
  "review-queue",
] as const;

for (const scenario of ERROR_SCENARIOS) {
  test(`error scenario ${scenario} blocks approve with a visible non-green pill`, () => {
    auditErrorScenarioBlockingVisibility(scenario);
  });
}

test("duplicate-po shows red Duplicate PO pill", () => {
  const chips = chipsForErrorScenario("duplicate-po");
  const dup = visibleReviewChips(chips).find((c) => c.id === "DUPLICATE");
  assert.equal(dup?.status, "fail");
});

test("low-confidence shows non-pass Confidence pill", () => {
  const chips = chipsForErrorScenario("low-confidence");
  const conf = visibleReviewChips(chips).find((c) => c.id === "CONFIDENCE");
  assert.ok(conf && conf.status !== "pass");
});

test("happy path does not block on visible pills alone", () => {
  const chips = chipsForErrorScenario("happy");
  assert.equal(approvalBlocked(chips), false);
  assert.equal(blockingHasVisibleNonPass(chips), true);
});