import type { DemoScenarioId } from "@/lib/demo-scenarios";
import {
  computedRollup,
  defaultTaxMeta,
  recalculatePoTotals,
  taxMetaFromShipTo,
} from "@/lib/po-totals";
import type { ExtractedPo, PoDemoMeta } from "@/lib/types";

/** List prices match supabase/seed.sql formulas (cart + shelf series). */
function baseMidwestPo(overrides: Partial<ExtractedPo> = {}): ExtractedPo {
  const cartUnit = 450 + 4 * 12.5;
  const shelfUnit = 280 + 56 * 8;
  const lines = [
    {
      part_number: "OC-CART-04",
      description: "Heavy-duty steel cart model 4",
      quantity: 6,
      unit: "EA",
      unit_price: cartUnit,
      line_total: cartUnit * 6,
    },
    {
      part_number: "OC-SHELF-56",
      description: 'Boltless shelving unit 56"',
      quantity: 4,
      unit: "EA",
      unit_price: shelfUnit,
      line_total: shelfUnit * 4,
    },
  ];
  const freight = 185;
  const taxMeta = defaultTaxMeta("midwest-clean");

  return recalculatePoTotals({
    po_number: "MWF-7721",
    po_date: "2026-11-18",
    customer_name: "Midwest Fabrication LLC",
    buyer_name: "Chris Nolan",
    buyer_email: "chris.nolan@midwestfab.example",
    bill_to: "2200 Steel Rd, Gary, IN 46402",
    ship_to: "2200 Steel Rd, Receiving Dock B, Gary, IN 46402",
    requested_ship_date: "2026-12-15",
    lines,
    subtotal: 0,
    tax: 0,
    freight,
    total: 0,
    ...taxMeta,
    payment_terms: "Net 30",
    ...overrides,
  });
}

const midwestSourceDemo = {
  sampleId: "midwest-clean",
  sourceFormat: "clean-pdf" as const,
};

export function fixtureForScenario(
  scenario: DemoScenarioId,
): { extracted: ExtractedPo; demoMeta: PoDemoMeta } {
  switch (scenario) {
    case "happy":
      return {
        extracted: baseMidwestPo({
          _demo: { scenario: "happy", ...midwestSourceDemo },
        }),
        demoMeta: { scenario: "happy" },
      };
    case "missing-ship-to":
      return {
        extracted: baseMidwestPo({
          ship_to: "",
          po_number: "7721-MST",
          _demo: { scenario: "missing-ship-to", ...midwestSourceDemo },
        }),
        demoMeta: { scenario: "missing-ship-to" },
      };
    case "erp-failure":
      return {
        extracted: {
          ...baseMidwestPo({
            po_number: "7721-ERP",
          }),
          _demo: {
            scenario: "erp-failure",
            simulateErpFail: true,
            ...midwestSourceDemo,
          },
        },
        demoMeta: { scenario: "erp-failure", simulateErpFail: true },
      };
    case "low-confidence": {
      const po = baseMidwestPo({
        po_number: "7721-LC",
        _demo: { scenario: "low-confidence", ...midwestSourceDemo },
      });
      const cart05Unit = 450 + 5 * 12.5;
      po.lines[0] = {
        ...po.lines[0],
        part_number: "OC-CART-05",
        unit_price: cart05Unit,
        line_total: cart05Unit * po.lines[0].quantity,
        source_part_number: "OC-CART-0?",
        source_unit_price: 512.5,
        source_correction_label: "OC-CART-05?",
        read_confidence: 0.41,
        part_alternatives: [
          { part_number: "OC-CART-05", label: "4850 on scan" },
          { part_number: "OC-CART-04", label: "4848 on scan" },
        ],
        source_text: "Qty 6  Part 4850/4858  Steel cart",
      };
      return {
        extracted: po,
        demoMeta: { scenario: "low-confidence" },
      };
    }
    case "duplicate-po":
      return {
        extracted: baseMidwestPo({
          po_number: DUPLICATE_SEED_PO_NUMBER,
          _demo: { scenario: "duplicate-po", ...midwestSourceDemo },
        }),
        demoMeta: { scenario: "duplicate-po" },
      };
    case "total-discrepancy": {
      const ship_to =
        "4100 Gridiron Pkwy, Receiving Dock 7, Chicago, IL 60609";
      const taxMeta = taxMetaFromShipTo(ship_to);
      const po = recalculatePoTotals(
        baseMidwestPo({
          po_number: "NG-5520",
          customer_name: "Northgrid Supply",
          buyer_name: "Alex Kim",
          buyer_email: "ap@northgrid.example",
          bill_to: "4100 Gridiron Pkwy, Chicago, IL 60609",
          ship_to,
          payment_terms: "Net 30",
          ...taxMeta,
          _demo: {
            scenario: "total-discrepancy",
            declaredTotalMismatch: true,
            sourceFormat: "serif-pdf",
          },
        }),
      );
      const computed = computedRollup(po).total;
      return {
        extracted: {
          ...po,
          total: Math.round((computed + 900) * 100) / 100,
        },
        demoMeta: { scenario: "total-discrepancy" },
      };
    }
    case "review-queue": {
      const cartUnit = 450 + 4 * 12.5;
      const cart5 = 450 + 5 * 12.5;
      const shelfUnit = 280 + 56 * 8;
      const ship_to = "1200 Warehouse Blvd, Portland, OR";
      const taxMeta = taxMetaFromShipTo(`${ship_to} 97201`);
      const extracted = recalculatePoTotals({
        po_number: "7721-RQ",
        po_date: "2026-11-22",
        customer_name: "Cascade Retail Group",
        buyer_name: "Jordan Lee",
        buyer_email: "jordan.lee@cascaderetail.example",
        bill_to: "1200 Warehouse Blvd, Portland, OR 97201",
        ship_to,
        requested_ship_date: "",
        payment_terms: "Net 30",
        freight: 95,
        lines: [
          {
            part_number: "OC-CART-04",
            description: "Heavy-duty steel cart model 4",
            quantity: 2,
            unit: "EA",
            unit_price: cartUnit,
            line_total: cartUnit * 2,
          },
          {
            part_number: "OC-CART-05",
            description: "Heavy-duty steel cart model 5",
            quantity: 3,
            unit: "EA",
            unit_price: cart5,
            line_total: cart5 * 3,
          },
          {
            part_number: "OC-SHELF-56",
            description: 'Boltless shelving unit 56"',
            quantity: 2,
            unit: "EA",
            unit_price: shelfUnit,
            line_total: shelfUnit * 2,
          },
        ],
        subtotal: 0,
        tax: 0,
        total: 0,
        ...taxMeta,
        _demo: {
          scenario: "review-queue",
          sourceFormat: "clean-pdf",
        },
      });
      return {
        extracted,
        demoMeta: { scenario: "review-queue" },
      };
    }
    default:
      return {
        extracted: baseMidwestPo(),
        demoMeta: { scenario: "happy" },
      };
  }
}

/** Fixtures used when seeding a persistent duplicate for the duplicate PO demo. */
export const DUPLICATE_SEED_PO_NUMBER = "3310";

export function duplicateSeedExtracted(): ExtractedPo {
  return baseMidwestPo({
    po_number: DUPLICATE_SEED_PO_NUMBER,
    po_date: "2026-10-02",
    requested_ship_date: "2026-11-01",
    _demo: { scenario: "duplicate-po", sampleId: "midwest-clean", sourceFormat: "clean-pdf" },
  });
}