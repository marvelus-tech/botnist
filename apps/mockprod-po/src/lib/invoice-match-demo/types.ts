export type LineMatchStatus =
  | "matched"
  | "overcharge"
  | "undercharge"
  | "not_on_quote"
  | "not_on_invoice"
  | "short_ship"
  | "qty_mismatch";

export type DocFormat = "oakmere_quote" | "midland_invoice" | "greer_invoice" | "tessaro_invoice";

export interface DocLine {
  lineNo: number;
  sku: string;
  description: string;
  qty: number;
  unit: string;
  unitPriceUsd: number;
}

export interface SourceDocument {
  kind: "quote" | "invoice";
  supplierName: string;
  reference: string;
  dateLabel: string;
  format: DocFormat;
  lines: DocLine[];
}

export interface QuoteRevision {
  version: string;
  approvedAtLabel: string;
  approvedBy: string;
  note: string;
}

export interface LineComparisonRow {
  id: string;
  skuKey: string;
  quoteLine: DocLine | null;
  invoiceLine: DocLine | null;
  status: LineMatchStatus;
  deltaUsd: number;
  detail: string;
}

export interface MatchSummary {
  rows: LineComparisonRow[];
  totalDeltaUsd: number;
  matchedCount: number;
  issueCount: number;
  allMatched: boolean;
  collapsedQuiet: boolean;
  estimatedMinutesSaved: number;
}

export type PairResolution =
  | "pending"
  | "approved"
  | "accepted_difference"
  | "correction_requested"
  | "waiting_on_corrected_invoice"
  | "rejected";

export interface CorrectionEmailDraft {
  id: string;
  to: string;
  subject: string;
  bodyHtml: string;
  approved: boolean;
  approvedAtIso: string | null;
}

export interface InvoicePair {
  id: string;
  supplierName: string;
  poRef: string;
  autoPaired: boolean;
  pairingConfidence: "high" | "needs_review";
  quote: SourceDocument;
  invoice: SourceDocument;
  quoteRevision: QuoteRevision | null;
  summary: MatchSummary;
  resolution: PairResolution;
  acceptReason: string | null;
  duplicateInvoiceNumber: string | null;
  paymentHold: boolean;
  correctionDraft: CorrectionEmailDraft | null;
  scannedAtIso: string;
}

export interface UnpairedInvoice {
  id: string;
  supplierName: string;
  invoiceNumber: string;
  amountUsd: number;
  receivedLabel: string;
  candidatePoRefs: string[];
}

export interface AuditRow {
  id: string;
  supplierName: string;
  invoiceNumber: string;
  poRef: string;
  periodMonth: string;
  status: "matched" | "overcharge" | "exception" | "unpaired" | "duplicate";
  deltaUsd: number;
  resolved: boolean;
}

export interface OutboxItem {
  id: string;
  kind: "correction_request";
  to: string;
  subject: string;
  previewLine: string;
  approvedAtLabel: string;
  pairId: string;
}

export type InvoiceMatchView = "inbox" | "comparison" | "audit";

export interface InvoiceMatchDemoState {
  view: InvoiceMatchView;
  selectedPairId: string | null;
  pairs: InvoicePair[];
  unpaired: UnpairedInvoice[];
  auditRows: AuditRow[];
  outbox: OutboxItem[];
  erpPaymentStatus: "idle" | "pending" | "held" | "exported" | "timeout";
  erpDetail: string | null;
  erpLastAtIso: string | null;
  erpSimulateTimeout: boolean;
  banner: { tone: "info" | "warn" | "success"; title: string; detail: string } | null;
  unpairedFocus: boolean;
  pairingPromptPairId: string | null;
}