import assert from "node:assert/strict";
import test from "node:test";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { duplicateSeedExtracted } from "@/lib/demo-fixtures";
import {
  chipsForErrorScenario,
  visibleReviewChips,
} from "@/lib/review-check-pills";
import { filterDuplicatePoMatches } from "@/lib/duplicate-po-match";
import { validatePurchaseOrder } from "@/lib/validation";
import type { ExtractedPo } from "@/lib/types";

const parts = [{ part_number: "OC-CART-04", list_price: 500 }];
const customers = [{ name: "Midwest Fabrication LLC" }];

function emptyOrder(): ExtractedPo {
  return {
    po_number: "",
    po_date: "",
    customer_name: "",
    buyer_name: "",
    buyer_email: "",
    bill_to: "",
    ship_to: "",
    lines: [],
    subtotal: 0,
    tax: 0,
    freight: 0,
    total: 0,
    requested_ship_date: "",
  };
}

test("empty PO fails Totals chip (never green with zero lines)", () => {
  const chips = validatePurchaseOrder(emptyOrder(), parts, customers);
  const math = chips.find((c) => c.id === "MATH");
  assert.equal(math?.status, "fail");
});

test("review-queue fixture has red ship date and ship-to, amber customer", () => {
  const chips = visibleReviewChips(chipsForErrorScenario("review-queue"));
  assert.equal(chips.find((c) => c.id === "SHIP_DATE")?.status, "fail");
  assert.equal(chips.find((c) => c.id === "SHIP_TO")?.status, "fail");
  assert.equal(chips.find((c) => c.id === "CUSTOMER")?.status, "warn");
  assert.equal(chips.find((c) => c.id === "MATH")?.status, "pass");
});

test("duplicate seed and incoming PO share customer and PO number", () => {
  const incoming = fixtureForScenario("duplicate-po").extracted;
  const seed = duplicateSeedExtracted();
  assert.equal(seed.po_number, incoming.po_number);
  assert.equal(seed.customer_name, incoming.customer_name);
});

test("duplicate match ignores same PO number with different customer", () => {
  const incoming = fixtureForScenario("duplicate-po").extracted;
  const rows = [
    {
      id: "harbor",
      status: "done",
      po_number: "3310",
      extracted_json: {
        customer_name: "Harbor Logistics Inc",
        po_number: "3310",
      },
    },
    {
      id: "midwest",
      status: "done",
      po_number: "3310",
      extracted_json: {
        customer_name: "Midwest Fabrication LLC",
        po_number: "3310",
      },
    },
  ];
  const matches = filterDuplicatePoMatches(
    rows,
    incoming.po_number,
    incoming.customer_name,
  );
  assert.equal(matches.length, 1);
  assert.equal(matches[0]?.id, "midwest");
});