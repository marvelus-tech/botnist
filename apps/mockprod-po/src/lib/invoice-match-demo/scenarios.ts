import { buildInitialInvoiceMatchState } from "./fixtures";
import type { InvoiceMatchDemoState } from "./types";

export type InvoicePresenterScenario = "baseline" | "erp-timeout" | "duplicate-focus";

export function applyInvoiceScenario(id: InvoicePresenterScenario): InvoiceMatchDemoState {
  const base = buildInitialInvoiceMatchState();
  if (id === "baseline") return base;
  if (id === "erp-timeout") {
    return { ...base, erpSimulateTimeout: true, erpPaymentStatus: "idle", erpDetail: null };
  }
  if (id === "duplicate-focus") {
    return { ...base, selectedPairId: "pair-b", view: "comparison" };
  }
  return base;
}