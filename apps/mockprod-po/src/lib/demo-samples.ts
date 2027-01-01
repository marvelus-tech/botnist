import { listPrice, rollupTotals } from "@/lib/catalog-prices";
import { defaultTaxMeta, recalculatePoTotals } from "@/lib/po-totals";
import type { ExtractedPo, PoLine } from "@/lib/types";

export type DemoSampleFormat = "clean-pdf" | "scan-pdf" | "email-body";

export interface DemoSampleDefinition {
  id: string;
  title: string;
  customer: string;
  format: DemoSampleFormat;
  formatLabel: string;
  description: string;
  storageFile: string;
  paymentTerms: string;
}

export const DEMO_SAMPLE_POS: DemoSampleDefinition[] = [
  {
    id: "midwest-clean",
    title: "Midwest Fabrication LLC",
    customer: "Midwest Fabrication LLC",
    format: "clean-pdf",
    formatLabel: "Modern branded PO (PDF)",
    description:
      "Typeset PO on letterhead with line table, Net 30 terms, and receiving dock ship-to.",
    storageFile: "mockprod-midwest-fabrication-po-7721.pdf",
    paymentTerms: "Net 30",
  },
  {
    id: "harbor-scan",
    title: "Harbor Logistics Inc",
    customer: "Harbor Logistics Inc",
    format: "scan-pdf",
    formatLabel: "Traditional serif PO (PDF)",
    description:
      "Faxed-style scan with skew and warehouse stamp. Common for distributors.",
    storageFile: "mockprod-harbor-logistics-po-4418-scan.pdf",
    paymentTerms: "Net 45",
  },
  {
    id: "tcb-email",
    title: "Test Company B",
    customer: "Test Company B",
    format: "email-body",
    formatLabel: "PO in email body",
    description:
      "Buyer pasted line items into email instead of attaching a formal PO.",
    storageFile: "mockprod-test-company-b-po-10482-email.pdf",
    paymentTerms: "Net 30",
  },
  {
    id: "ridge-legacy",
    title: "Ridge Cast Industries",
    customer: "Ridge Cast Industries",
    format: "clean-pdf",
    formatLabel: "Legacy plain-text printout",
    description:
      "Monospaced dot-matrix style PO with buyer item numbers and ship-via block.",
    storageFile: "mockprod-midwest-fabrication-po-7721.pdf",
    paymentTerms: "2% 10 Net 30",
  },
];

function line(
  part_number: string,
  description: string,
  quantity: number,
  unit = "EA",
): PoLine {
  const unit_price = listPrice(part_number) ?? 0;
  return {
    part_number,
    description,
    quantity,
    unit,
    unit_price,
    line_total: Math.round(unit_price * quantity * 100) / 100,
  };
}

export function extractedForSample(sampleId: string): ExtractedPo | null {
  switch (sampleId) {
    case "midwest-clean": {
      const lines = [
        line("OC-CART-04", "Heavy-duty steel cart, model 4", 6),
        line("OC-SHELF-56", 'Boltless shelving unit, 56" wide', 4),
      ];
      const freight = 185;
      const taxMeta = defaultTaxMeta("midwest-clean");
      const { subtotal, tax, total } = rollupTotals(lines, freight, taxMeta.tax_rate);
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
        subtotal,
        tax,
        freight,
        total,
        ...taxMeta,
        payment_terms: "Net 30",
        ship_via: "Oakmere Truck",
        po_note: "Deliver to receiving; call 30 min ahead.",
        _demo: { scenario: "happy", sampleId, sourceFormat: "modern-pdf" },
      });
    }
    case "harbor-scan": {
      const lines = [
        line("OC-SHELF-72", 'Boltless shelving 72"', 3),
        line("OC-CART-20", "Steel cart model 20", 2),
      ];
      const freight = 210;
      const taxMeta = defaultTaxMeta("harbor-scan");
      const { subtotal, tax, total } = rollupTotals(lines, freight, taxMeta.tax_rate);
      return recalculatePoTotals({
        po_number: "HLI-4418",
        po_date: "2026-10-28",
        customer_name: "Harbor Logistics Inc",
        buyer_name: "Jordan Lee",
        buyer_email: "jlee@harborlog.example",
        bill_to: "88 Dock St, Baltimore, MD 21202",
        ship_to: "88 Dock St, Warehouse 3, Baltimore, MD 21202",
        requested_ship_date: "2026-11-22",
        lines,
        subtotal,
        tax,
        freight,
        total,
        ...taxMeta,
        payment_terms: "Net 45",
        ship_via: "FedEx Freight",
        _demo: { scenario: "happy", sampleId, sourceFormat: "serif-pdf" },
      });
    }
    case "ridge-legacy": {
      const lines: PoLine[] = [
        {
          ...line("OC-BENCH-04", "Assembly bench 4", 2),
          buyer_item_number: "RC-BNCH-04",
        },
        {
          ...line("OC-SHELF-48", 'Shelving 48"', 5),
          buyer_item_number: "RC-SHF-48",
        },
        {
          ...line("OC-CART-12", "Cart model 12", 3),
          buyer_item_number: "RC-CRT-12",
        },
      ];
      const freight = 165;
      const taxMeta = defaultTaxMeta("midwest-clean");
      const { subtotal, tax, total } = rollupTotals(lines, freight, taxMeta.tax_rate);
      return recalculatePoTotals({
        po_number: "RCI-9033",
        po_date: "2026-10-14",
        customer_name: "Ridge Cast Industries",
        buyer_name: "Pat Nguyen",
        buyer_email: "orders@ridgecast.example",
        bill_to: "400 Foundry Ln, Erie, PA 16501",
        ship_to: "400 Foundry Ln, Bay 2, Erie, PA 16501",
        requested_ship_date: "2026-11-08",
        lines,
        subtotal,
        tax,
        freight,
        total,
        ...taxMeta,
        payment_terms: "2% 10 Net 30",
        ship_via: "Will call",
        po_note: "CONFIDENTIAL PRICING — internal use only",
        _demo: { scenario: "happy", sampleId: "ridge-legacy", sourceFormat: "legacy-text" },
      });
    }
    case "tcb-email": {
      const lines = [
        line("OC-CART-48", "Heavy-duty cart model 48", 2),
        line("OC-SHELF-60", 'Shelving unit 60"', 4),
      ];
      const freight = 142;
      const taxMeta = defaultTaxMeta("tcb-email");
      const { subtotal, tax, total } = rollupTotals(lines, freight, taxMeta.tax_rate);
      return recalculatePoTotals({
        po_number: "TCB-10482",
        po_date: "2026-11-05",
        customer_name: "Test Company B",
        buyer_name: "Dana Reeves",
        buyer_email: "dana.reeves@testcompanyb.example",
        bill_to: "100 Demo Way, Cleveland, OH 44101",
        ship_to: "100 Demo Way, Receiving, Cleveland, OH 44101",
        requested_ship_date: "2026-12-02",
        lines,
        subtotal,
        tax,
        freight,
        total,
        ...taxMeta,
        payment_terms: "Net 30",
        _demo: { scenario: "happy", sampleId, sourceFormat: "email-body" },
      });
    }
    default:
      return null;
  }
}

export function getSampleById(id: string) {
  return DEMO_SAMPLE_POS.find((s) => s.id === id) ?? null;
}