import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDeltaCell, formatDeltaSummary } from "./format-money";

test("formatDeltaCell uses leading minus before dollar sign", () => {
  assert.equal(formatDeltaCell(-890), "-$890.00");
  assert.equal(formatDeltaCell(390), "+$390.00");
});

test("formatDeltaSummary under/over wording", () => {
  assert.equal(formatDeltaSummary(-505), "$505.00 under");
  assert.equal(formatDeltaSummary(390), "$390.00 over");
});