import assert from "node:assert/strict";
import test from "node:test";
import { buildErpPreview } from "@/lib/integration-preview";
import { computedRollup, recalculatePoTotals } from "@/lib/po-totals";
import type { ExtractedPo } from "@/lib/types";

function basePo(): ExtractedPo {
  return recalculatePoTotals({
    po_number: "PO-1",
    po_date: "2026-01-01",
    customer_name: "Acme",
    buyer_name: "Buyer",
    buyer_email: "b@example.com",
    bill_to: "A",
    ship_to: "B",
    requested_ship_date: "2026-02-01",
    lines: [
      {
        part_number: "OC-CART-04",
        quantity: 9,
        unit_price: 500,
        line_total: 4500,
      },
    ],
    subtotal: 0,
    tax: 0,
    freight: 0,
    total: 0,
    tax_rate: 0.07,
  });
}

test("ERP preview total tracks edited line qty, not stale PO header total", () => {
  let po = basePo();
  const headerTotal = 14320;
  po = {
    ...po,
    total: headerTotal,
    _demo: { declaredTotalMismatch: true },
  };
  assert.notEqual(po.total, computedRollup(po).total);

  const preview9 = buildErpPreview(po, "preview");
  assert.equal(preview9.lines[0].qty, 9);
  assert.equal(preview9.orderTotal, computedRollup(po).total);

  po = recalculatePoTotals({
    ...po,
    lines: [{ ...po.lines[0], quantity: 8 }],
  });
  const preview8 = buildErpPreview(po, "preview");
  assert.equal(preview8.lines[0].qty, 8);
  assert.equal(preview8.orderTotal, computedRollup(po).total);
  assert.notEqual(preview8.orderTotal, headerTotal);
});