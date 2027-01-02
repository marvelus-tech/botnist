import { compareQuoteToInvoice } from "./match";
import type {
  AuditRow,
  InvoiceMatchDemoState,
  InvoicePair,
  SourceDocument,
  UnpairedInvoice,
} from "./types";

function pair(
  base: Omit<InvoicePair, "summary" | "resolution" | "acceptReason" | "correctionDraft" | "paymentHold"> & {
    resolution?: InvoicePair["resolution"];
    paymentHold?: boolean;
  },
): InvoicePair {
  const summary = compareQuoteToInvoice(base.quote, base.invoice);
  const paymentHold = base.paymentHold ?? !summary.allMatched;
  return {
    ...base,
    summary,
    resolution: base.resolution ?? "pending",
    acceptReason: null,
    correctionDraft: null,
    paymentHold,
  };
}

const pairAQuote: SourceDocument = {
  kind: "quote",
  supplierName: "Midland Steel Supply",
  reference: "PO-4471",
  dateLabel: "Jan 3, 2027",
  format: "oakmere_quote",
  lines: [
    { lineNo: 1, sku: "MS-4808", description: "Steel angle 4 x 4 x 1/4 in, 20 ft", qty: 24, unit: "ea", unitPriceUsd: 118.5 },
    { lineNo: 2, sku: "MS-9920", description: "Flat bar 1/2 x 3 in ASTM A36", qty: 40, unit: "ea", unitPriceUsd: 42.0 },
    { lineNo: 3, sku: "MS-1102", description: "Burn table setup fee", qty: 1, unit: "lot", unitPriceUsd: 285.0 },
  ],
};

const pairAInvoice: SourceDocument = {
  kind: "invoice",
  supplierName: "Midland Steel Supply",
  reference: "INV-88421",
  dateLabel: "Jan 6, 2027",
  format: "midland_invoice",
  lines: pairAQuote.lines.map((l, i) => ({ ...l, lineNo: i + 1 })),
};

const pairBQuote: SourceDocument = {
  kind: "quote",
  supplierName: "Greer & Lowe Fulfillment",
  reference: "PO-8820",
  dateLabel: "Dec 28, 2026",
  format: "oakmere_quote",
  lines: [
    { lineNo: 1, sku: "GL-RB-96", description: 'Pallet rack beam 96"', qty: 12, unit: "ea", unitPriceUsd: 164.0 },
    { lineNo: 2, sku: "GL-WD-42", description: "Wire deck 42 x 46", qty: 24, unit: "ea", unitPriceUsd: 58.0 },
    { lineNo: 3, sku: "GL-UP-16", description: "Upright frame 16 ft", qty: 10, unit: "ea", unitPriceUsd: 273.0 },
    { lineNo: 4, sku: "GL-ANK-1", description: "Anchor bolt kit (4 bolts)", qty: 10, unit: "kit", unitPriceUsd: 24.0 },
  ],
};

const pairBInvoice: SourceDocument = {
  kind: "invoice",
  supplierName: "Greer & Lowe Fulfillment",
  reference: "INV-GL-33910",
  dateLabel: "Jan 5, 2027",
  format: "greer_invoice",
  lines: [
    pairBQuote.lines[0]!,
    pairBQuote.lines[1]!,
    { ...pairBQuote.lines[2]!, unitPriceUsd: 312.0 },
    pairBQuote.lines[3]!,
  ],
};

const pairCQuote: SourceDocument = {
  kind: "quote",
  supplierName: "Tessaro Precision Machining",
  reference: "PO-2219",
  dateLabel: "Rev 2 · approved Jan 5, 2027",
  format: "oakmere_quote",
  lines: [
    { lineNo: 1, sku: "TS-VISE-6", description: 'Precision vice 6"', qty: 4, unit: "ea", unitPriceUsd: 890.0 },
    { lineNo: 2, sku: "TS-SEQ-10", description: "Soft jaw set (aluminum)", qty: 4, unit: "set", unitPriceUsd: 126.0 },
    { lineNo: 3, sku: "TS-SETUP", description: "First article inspection", qty: 1, unit: "lot", unitPriceUsd: 420.0 },
  ],
};

const pairCInvoice: SourceDocument = {
  kind: "invoice",
  supplierName: "Tessaro Precision Machining",
  reference: "INV-TP-7712",
  dateLabel: "Jan 6, 2027",
  format: "tessaro_invoice",
  lines: [
    { ...pairCQuote.lines[0]!, qty: 3 },
    pairCQuote.lines[1]!,
    { lineNo: 4, sku: "TS-PUMP-1", description: "Coolant sump pump rebuild kit", qty: 1, unit: "kit", unitPriceUsd: 385.0 },
    pairCQuote.lines[2]!,
  ],
};

export function buildInvoicePairs(): InvoicePair[] {
  return [
    pair({
      id: "pair-a",
      supplierName: "Midland Steel Supply",
      poRef: "PO-4471",
      autoPaired: true,
      pairingConfidence: "high",
      quote: pairAQuote,
      invoice: pairAInvoice,
      quoteRevision: null,
      duplicateInvoiceNumber: null,
      scannedAtIso: "2027-01-07T08:42:00-05:00",
      paymentHold: false,
      resolution: "approved",
    }),
    pair({
      id: "pair-b",
      supplierName: "Greer & Lowe Fulfillment",
      poRef: "PO-8820",
      autoPaired: true,
      pairingConfidence: "high",
      quote: pairBQuote,
      invoice: pairBInvoice,
      quoteRevision: null,
      duplicateInvoiceNumber: "INV-GL-33910-DUP",
      scannedAtIso: "2027-01-07T09:18:00-05:00",
    }),
    pair({
      id: "pair-c",
      supplierName: "Tessaro Precision Machining",
      poRef: "PO-2219",
      autoPaired: true,
      pairingConfidence: "high",
      quote: pairCQuote,
      invoice: pairCInvoice,
      quoteRevision: {
        version: "Rev 2",
        approvedAtLabel: "Jan 5, 2027 · 2:14 PM",
        approvedBy: "Alex Mercer",
        note: "Compared to Rev 2 (soft jaw material change). Rev 1 omitted.",
      },
      duplicateInvoiceNumber: null,
      scannedAtIso: "2027-01-07T10:06:00-05:00",
    }),
  ];
}

function auditRows(): AuditRow[] {
  const rows: AuditRow[] = [
    { id: "aud-1", supplierName: "Midland Steel Supply", invoiceNumber: "INV-88421", poRef: "PO-4471", periodMonth: "Jan 2027", status: "matched", deltaUsd: 0, resolved: true },
    { id: "aud-2", supplierName: "Greer & Lowe Fulfillment", invoiceNumber: "INV-GL-33910", poRef: "PO-8820", periodMonth: "Jan 2027", status: "overcharge", deltaUsd: 390, resolved: false },
    { id: "aud-3", supplierName: "Tessaro Precision Machining", invoiceNumber: "INV-TP-7712", poRef: "PO-2219", periodMonth: "Jan 2027", status: "exception", deltaUsd: 475, resolved: false },
    { id: "aud-4", supplierName: "Kessler-Dunn Industrial Supply", invoiceNumber: "INV-KD-9022", poRef: "PO-5510", periodMonth: "Dec 2026", status: "matched", deltaUsd: 0, resolved: true },
    { id: "aud-5", supplierName: "Redwick Electronics Assembly", invoiceNumber: "INV-RE-4410", poRef: "PO-9902", periodMonth: "Dec 2026", status: "matched", deltaUsd: 0, resolved: true },
    { id: "aud-6", supplierName: "Copperline Collision Centers", invoiceNumber: "INV-CC-1180", poRef: "", periodMonth: "Nov 2026", status: "unpaired", deltaUsd: 0, resolved: false },
  ];
  return rows;
}

export function buildInitialInvoiceMatchState(): InvoiceMatchDemoState {
  return {
    view: "inbox",
    selectedPairId: "pair-b",
    pairs: buildInvoicePairs(),
    unpaired: [
      {
        id: "unp-1",
        supplierName: "Copperline Collision Centers",
        invoiceNumber: "INV-CC-1180",
        amountUsd: 2140.0,
        receivedLabel: "Jan 4, 2027",
        candidatePoRefs: ["PO-1180", "PO-4401"],
      },
    ],
    auditRows: auditRows(),
    outbox: [],
    erpPaymentStatus: "held",
    erpDetail: "AP export on hold until invoice exceptions are cleared.",
    erpLastAtIso: null,
    erpSimulateTimeout: false,
    banner: {
      tone: "warn",
      title: "$390 overcharge on Greer & Lowe · PO-8820",
      detail: "Three lines match. Upright frame unit price is $39 high on each of 10 frames.",
    },
    pairingPromptPairId: null,
  };
}

export function pairById(state: InvoiceMatchDemoState, id: string | null) {
  return state.pairs.find((p) => p.id === id) ?? null;
}