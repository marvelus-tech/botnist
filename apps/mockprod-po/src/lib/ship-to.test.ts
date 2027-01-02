import assert from "node:assert/strict";
import test from "node:test";
import { parseShipTo } from "@/lib/ship-to";
import { extractedForSample } from "@/lib/demo-samples";

test("Harbor Logistics ship-to splits street, city, state, ZIP", () => {
  const po = extractedForSample("harbor-scan");
  assert.ok(po);
  const r = parseShipTo(po.ship_to, { siteName: po.customer_name });
  assert.equal(r.name, "Harbor Logistics Inc");
  assert.equal(r.street, "88 Dock St, Warehouse 3");
  assert.equal(r.city, "Baltimore");
  assert.equal(r.state, "MD");
  assert.equal(r.zip, "21202");
});

test("Midwest Fabrication ship-to splits dock line from city", () => {
  const po = extractedForSample("midwest-clean");
  assert.ok(po);
  const r = parseShipTo(po.ship_to, { siteName: po.customer_name });
  assert.equal(r.name, "Midwest Fabrication LLC");
  assert.equal(r.street, "2200 Steel Rd, Receiving Dock B");
  assert.equal(r.city, "Gary");
  assert.equal(r.state, "IN");
  assert.equal(r.zip, "46402");
});

test("Test Company B email sample ship-to", () => {
  const po = extractedForSample("tcb-email");
  assert.ok(po);
  const r = parseShipTo(po.ship_to, { siteName: po.customer_name });
  assert.equal(r.city, "Cleveland");
  assert.equal(r.state, "OH");
  assert.equal(r.zip, "44101");
  assert.match(r.street, /100 Demo Way/);
});