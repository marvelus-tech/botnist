import assert from "node:assert/strict";
import test from "node:test";
import { extractedForSample } from "@/lib/demo-samples";
import { listPrice } from "@/lib/catalog-prices";
import { validatePurchaseOrder } from "@/lib/validation";

/** Mirrors supabase seed: carts 01–20, shelves 48–72 step 2. */
function seededPartsCatalog() {
  const parts: { part_number: string; list_price: number }[] = [];
  for (let n = 1; n <= 20; n += 1) {
    const part_number = `OC-CART-${String(n).padStart(2, "0")}`;
    parts.push({ part_number, list_price: listPrice(part_number)! });
  }
  for (let n = 48; n <= 72; n += 2) {
    const part_number = `OC-SHELF-${n}`;
    parts.push({ part_number, list_price: listPrice(part_number)! });
  }
  return parts;
}

test("happy-path samples pass catalog price validation", () => {
  const customers = [{ id: "c1", name: "Test Company B" }];
  const parts = seededPartsCatalog();
  for (const sampleId of [
    "midwest-clean",
    "harbor-scan",
    "tcb-email",
    "ridge-legacy",
  ] as const) {
    const po = extractedForSample(sampleId);
    assert.ok(po, sampleId);
    const chips = validatePurchaseOrder(po, parts, customers, {});
    const price = chips.find((c) => c.id === "PRICE");
    const part = chips.find((c) => c.id === "PART");
    assert.equal(price?.status, "pass", `${sampleId} PRICE`);
    assert.notEqual(part?.status, "fail", `${sampleId} PART`);
  }
});