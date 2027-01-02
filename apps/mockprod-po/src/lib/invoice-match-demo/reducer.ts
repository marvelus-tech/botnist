import { INVOICE_ERP_WRITE_AT } from "./dates";
import { exportablePairs } from "./export-eligibility";
import { pairById } from "./fixtures";
import { supplierApEmail } from "./suppliers";
import type { CorrectionEmailDraft, InvoiceMatchDemoState } from "./types";

function mapPair(
  state: InvoiceMatchDemoState,
  pairId: string,
  fn: (p: NonNullable<ReturnType<typeof pairById>>) => NonNullable<ReturnType<typeof pairById>>,
) {
  return {
    ...state,
    pairs: state.pairs.map((p) => (p.id === pairId ? fn(p) : p)),
  };
}

export function setView(
  state: InvoiceMatchDemoState,
  view: InvoiceMatchDemoState["view"],
): InvoiceMatchDemoState {
  return { ...state, view, banner: view === "audit" ? null : state.banner };
}

export function selectPair(state: InvoiceMatchDemoState, pairId: string): InvoiceMatchDemoState {
  return {
    ...state,
    selectedPairId: pairId,
    view: "comparison" as const,
    unpairedFocus: false,
    banner: null,
  };
}

export function focusUnpairedInbox(state: InvoiceMatchDemoState): InvoiceMatchDemoState {
  return {
    ...state,
    selectedPairId: null,
    unpairedFocus: true,
    view: "inbox" as const,
    banner: null,
  };
}

export function approveMatch(state: InvoiceMatchDemoState, pairId: string) {
  let next = mapPair(state, pairId, (p) => ({
    ...p,
    resolution: "approved",
    paymentHold: false,
  }));
  next = refreshPaymentHold(next);
  return {
    ...next,
    banner: {
      tone: "success" as const,
      title: "Match approved",
      detail: "Payment export can proceed for this invoice.",
    },
  };
}

export function acceptDifference(state: InvoiceMatchDemoState, pairId: string, reason: string) {
  let next = mapPair(state, pairId, (p) => ({
    ...p,
    resolution: "accepted_difference",
    acceptReason: reason,
    paymentHold: false,
  }));
  next = refreshPaymentHold(next);
  return next;
}

export function rejectPair(state: InvoiceMatchDemoState, pairId: string) {
  return mapPair(state, pairId, (p) => ({
    ...p,
    resolution: "rejected",
    paymentHold: true,
  }));
}

function correctionBody(supplier: string, poRef: string, invoiceRef: string, issues: string): string {
  return `<p>Hello accounts team,</p>
<p>Our AP review of invoice <strong>${invoiceRef}</strong> against Oakmere PO <strong>${poRef}</strong> found differences we need corrected before we can release payment.</p>
<p>${issues}</p>
<p>Please send a revised invoice or credit memo reflecting the approved quote. Reply to this thread if you need our signed quote PDF.</p>
<p>Thank you,<br/>Dana Reeves<br/>Oakmere Industrial · Accounts payable</p>`;
}

export function requestCorrection(state: InvoiceMatchDemoState, pairId: string) {
  const p = pairById(state, pairId);
  if (!p) return state;
  const issues = p.summary.rows
    .filter((r) => r.status !== "matched")
    .map((r) => r.detail)
    .join(" ");
  const draft: CorrectionEmailDraft = {
    id: `corr-${pairId}`,
    to: supplierApEmail(p.supplierName),
    subject: `Correction requested: ${p.invoice.reference} vs ${p.poRef}`,
    bodyHtml: correctionBody(p.supplierName, p.poRef, p.invoice.reference, issues || "Line totals do not match the approved quote."),
    approved: false,
    approvedAtIso: null,
  };
  return mapPair(state, pairId, (x) => ({
    ...x,
    resolution: "correction_requested",
    correctionDraft: draft,
    paymentHold: true,
  }));
}

export function approveCorrectionEmail(state: InvoiceMatchDemoState, pairId: string) {
  const p = pairById(state, pairId);
  if (!p?.correctionDraft) return state;
  const approvedAt = INVOICE_ERP_WRITE_AT;
  let next = mapPair(state, pairId, (x) => ({
    ...x,
    resolution: "waiting_on_corrected_invoice",
    correctionDraft: x.correctionDraft
      ? { ...x.correctionDraft, approved: true, approvedAtIso: approvedAt }
      : null,
  }));
  next = {
    ...next,
    outbox: [
      ...next.outbox,
      {
        id: `out-${pairId}`,
        kind: "correction_request" as const,
        to: p.correctionDraft.to,
        subject: p.correctionDraft.subject,
        approvedAtLabel: "Jan 7, 2027 · 2:48 PM",
        pairId,
      },
    ],
  };
  return next;
}

function refreshPaymentHold(state: InvoiceMatchDemoState): InvoiceMatchDemoState {
  const anyHold = state.pairs.some((p) => p.paymentHold && p.resolution === "pending");
  return {
    ...state,
    erpPaymentStatus: anyHold ? "held" : state.erpPaymentStatus === "timeout" ? "timeout" : "idle",
    erpDetail: anyHold ? "AP export on hold until invoice exceptions are cleared." : "Ready to export cleared invoices to ERP.",
  };
}

export function exportPayments(state: InvoiceMatchDemoState) {
  const openPending = state.pairs.some((p) => p.paymentHold && p.resolution === "pending");
  if (!state.erpSimulateTimeout && openPending) {
    return {
      ...state,
      erpPaymentStatus: "held" as const,
      erpDetail: "Cannot export while invoices are still on hold.",
      banner: {
        tone: "warn" as const,
        title: "Payment export blocked",
        detail: "Resolve or approve every open exception first.",
      },
    };
  }
  const cleared = exportablePairs(state);
  if (cleared.length === 0) {
    return {
      ...state,
      erpPaymentStatus: "held" as const,
      erpDetail: "Cannot export while invoices are still on hold.",
      banner: {
        tone: "warn" as const,
        title: "Payment export blocked",
        detail: "Resolve or approve every open exception first.",
      },
    };
  }
  const partial = state.pairs.some((p) => p.paymentHold && p.resolution === "pending");
  const clearedLabel =
    cleared.length === 1
      ? "Exporting 1 cleared invoice to Global Shop AP."
      : `Exporting ${cleared.length} cleared invoices to Global Shop AP.`;
  if (state.erpSimulateTimeout) {
    return {
      ...state,
      erpPaymentStatus: "timeout" as const,
      erpDetail: "Global Shop AP did not respond. Retry keeps your approvals on this screen.",
      banner: {
        tone: "warn" as const,
        title: "ERP timeout",
        detail: "Payment batch was not written. Retry when Global Shop is reachable.",
      },
    };
  }
  return {
    ...state,
    erpPaymentStatus: "exported" as const,
    erpDetail: partial
      ? `${clearedLabel} Open exceptions were not included.`
      : "Batch PAY-2027-0107 exported to Global Shop Solutions (simulated).",
    erpLastAtIso: INVOICE_ERP_WRITE_AT,
    banner: {
      tone: "success" as const,
      title: partial ? "Partial payment export" : "Payments exported",
      detail: partial
        ? clearedLabel.replace("Exporting", "Exported")
        : "Cleared invoices sent to ERP for posting.",
    },
  };
}

export function retryErpExport(state: InvoiceMatchDemoState) {
  return exportPayments({ ...state, erpSimulateTimeout: false });
}

export function confirmUnpairedPairing(
  state: InvoiceMatchDemoState,
  unpairedId: string,
  poRef: string,
) {
  return {
    ...state,
    unpaired: state.unpaired.filter((u) => u.id !== unpairedId),
    banner: {
      tone: "info" as const,
      title: `Pairing ${poRef}`,
      detail: "Scanning quote and invoice to build a comparison.",
    },
    pairingPromptPairId: null,
  };
}