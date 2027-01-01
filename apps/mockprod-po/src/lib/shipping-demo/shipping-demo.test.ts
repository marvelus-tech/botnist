import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInitialShippingDemoState } from "@/lib/shipping-demo/fixtures";
import {
  approveAndSendQuotes,
  applyWeightFromPackingList,
  canApproveSend,
  commitErpBooking,
  quoteComparisonRows,
  selectBookingCarrier,
} from "@/lib/shipping-demo/reducer";

test("baseline granary has four carrier drafts and approve send enabled", () => {
  const s = buildInitialShippingDemoState();
  assert.equal(s.shipments.length, 5);
  assert.equal(s.selectedShipmentId, "ship-granary");
  const g = s.shipments.find((x) => x.soNumber === "SO-10491");
  assert.ok(g);
  assert.equal(g!.carrierDrafts.length, 4);
  assert.equal(canApproveSend(s, g!.id), true);
});

test("hemlock missing weight blocks send until packing list applied", () => {
  let s = buildInitialShippingDemoState();
  const h = s.shipments.find((x) => x.soNumber === "SO-10494")!;
  assert.equal(h.weightLb, null);
  assert.equal(canApproveSend({ ...s, selectedShipmentId: h.id }, h.id), false);
  s = applyWeightFromPackingList({ ...s, selectedShipmentId: h.id }, h.id);
  const h2 = s.shipments.find((x) => x.soNumber === "SO-10494")!;
  assert.ok(h2.weightLb! > 0);
  assert.equal(canApproveSend({ ...s, selectedShipmentId: h.id }, h.id), true);
});

test("send quotes produces comparable rates", () => {
  let s = buildInitialShippingDemoState();
  const id = "ship-granary";
  s = approveAndSendQuotes(s, id);
  assert.equal(s.outbox.length, 4);
  const rows = quoteComparisonRows(s, id);
  assert.ok(rows.length >= 3);
  assert.ok(rows.some((r) => r.bestValue));
});