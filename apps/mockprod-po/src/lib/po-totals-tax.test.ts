import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taxMetaFromShipTo } from "@/lib/po-totals";
import { fixtureForScenario } from "@/lib/demo-fixtures";

describe("taxMetaFromShipTo", () => {
  it("uses Illinois label for Chicago ship-to", () => {
    const meta = taxMetaFromShipTo(
      "4100 Gridiron Pkwy, Receiving Dock 7, Chicago, IL 60609",
    );
    assert.equal(meta.tax_label, "Illinois sales tax (6.25%)");
    assert.equal(meta.tax_rate, 0.0625);
  });

  it("Northgrid discrepancy fixture matches ship-to state", () => {
    const { extracted } = fixtureForScenario("total-discrepancy");
    assert.equal(extracted.tax_label, "Illinois sales tax (6.25%)");
    assert.match(extracted.ship_to, /IL 60609/);
  });
});