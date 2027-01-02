import type { InvoiceMatchDemoState, InvoicePair } from "./types";

/** Invoices cleared for ERP posting (matched and explicitly released). */
export function exportablePairs(state: InvoiceMatchDemoState): InvoicePair[] {
  return state.pairs.filter(
    (p) =>
      p.summary.allMatched &&
      !p.paymentHold &&
      (p.resolution === "approved" || p.resolution === "accepted_difference"),
  );
}

export function openExceptionPairs(state: InvoiceMatchDemoState): InvoicePair[] {
  return state.pairs.filter((p) => p.paymentHold && p.resolution === "pending");
}

export function erpExportSummary(state: InvoiceMatchDemoState): string {
  const n = exportablePairs(state).length;
  const open = openExceptionPairs(state).length;
  if (state.erpSimulateTimeout && n > 0) {
    return (
      state.erpDetail ??
      `Exporting ${n} cleared invoice${n === 1 ? "" : "s"}. ${open} pair${open === 1 ? "" : "s"} with exceptions stay on hold.`
    );
  }
  if (open > 0) return "AP export on hold until invoice exceptions are cleared.";
  if (n === 0) return "AP export on hold until invoice exceptions are cleared.";
  return state.erpDetail ?? "Export cleared invoices to Global Shop AP.";
}