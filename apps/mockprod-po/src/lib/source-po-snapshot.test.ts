import assert from "node:assert/strict";
import test from "node:test";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { frozenSourcePo } from "@/lib/source-po-snapshot";

test("frozen source preserves smudged OCR on low-confidence line", () => {
  const { extracted } = fixtureForScenario("low-confidence");
  const source = frozenSourcePo(extracted);
  assert.equal(source.lines[0]?.part_number, "OC-CART-0?");
  assert.equal(source.lines[0]?.unit_price, 512.5);
});