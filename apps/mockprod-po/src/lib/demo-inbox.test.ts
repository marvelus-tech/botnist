import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_INBOX_ROWS, INBOX_RESET_EVENT } from "@/lib/demo-inbox";
import { extractedForSample } from "@/lib/demo-samples";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { money } from "@/lib/po-totals";

test("inbox reset event name is stable for client listeners", () => {
  assert.equal(INBOX_RESET_EVENT, "mockprod-inbox-reset");
});

test("inbox amounts match sample or scenario fixture totals", () => {
  for (const row of DEMO_INBOX_ROWS) {
    const expected = row.sampleId
      ? money(extractedForSample(row.sampleId)?.total ?? 0)
      : row.scenario
        ? money(fixtureForScenario(row.scenario).extracted.total)
        : null;
    assert.ok(expected, `row ${row.id} missing sampleId/scenario`);
    assert.equal(
      row.amount,
      expected,
      `inbox amount for ${row.poNumber}`,
    );
  }
});