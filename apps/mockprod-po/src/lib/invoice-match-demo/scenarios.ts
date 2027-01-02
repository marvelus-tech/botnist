import { buildInitialInvoiceMatchState } from "./fixtures";
import type { InvoiceMatchDemoState } from "./types";

export type InvoicePresenterScenario = "baseline" | "erp-timeout" | "duplicate-focus";

export function applyInvoiceScenario(id: InvoicePresenterScenario): InvoiceMatchDemoState {
  const base = buildInitialInvoiceMatchState();
  if (id === "baseline") return { ...base, unpairedFocus: false, banner: null };
  if (id === "erp-timeout") {
    return {
      ...base,
      erpSimulateTimeout: true,
      erpPaymentStatus: "idle",
      erpDetail:
        "Exporting 1 cleared invoice. Greer & Lowe and Tessaro still have open exceptions on hold.",
      banner: null,
      pairs: base.pairs.map((p) =>
        p.id === "pair-a"
          ? { ...p, paymentHold: false, resolution: "approved" as const }
          : { ...p, paymentHold: true, resolution: "pending" as const },
      ),
    };
  }
  if (id === "duplicate-focus") {
    return { ...base, selectedPairId: "pair-b", view: "comparison" };
  }
  return base;
}