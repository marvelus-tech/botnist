import { exportablePairs } from "./export-eligibility";
import { formatDeltaSummary } from "./format-money";
import type { InvoiceMatchDemoState, InvoicePair, UnpairedInvoice } from "./types";

export type ContextBanner = {
  tone: "info" | "warn" | "success";
  title: string;
  detail: string;
};

export function bannerForPair(pair: InvoicePair): ContextBanner {
  if (pair.id === "pair-a") {
    if (pair.resolution === "approved") {
      return {
        tone: "success",
        title: `Midland Steel · ${pair.poRef} matched`,
        detail: `All lines passed. About ${pair.summary.estimatedMinutesSaved} minutes saved on this check.`,
      };
    }
    return {
      tone: "success",
      title: `Midland Steel · ${pair.poRef} ready to approve`,
      detail: "All lines match the approved quote.",
    };
  }
  if (pair.id === "pair-b") {
    return {
      tone: "warn",
      title: `$390 overcharge on Greer & Lowe · ${pair.poRef}`,
      detail: "Three lines match. Upright frame unit price is $39 high on each of 10 frames.",
    };
  }
  if (pair.id === "pair-c") {
    const under = formatDeltaSummary(pair.summary.totalDeltaUsd);
    const notOnQuote = pair.summary.rows.filter((r) => r.status === "not_on_quote").length;
    const shortShip = pair.summary.rows.filter((r) => r.status === "short_ship").length;
    return {
      tone: "warn",
      title: `Tessaro Precision · ${pair.poRef}: ${under}`,
      detail: `${notOnQuote} unquoted line · ${shortShip} short ship vs Rev 2.`,
    };
  }
  const summary = formatDeltaSummary(pair.summary.totalDeltaUsd);
  return {
    tone: pair.summary.allMatched ? "success" : "warn",
    title: `${pair.supplierName} · ${pair.poRef}`,
    detail: pair.summary.allMatched ? "All lines match." : `${pair.summary.issueCount} exceptions · ${summary}.`,
  };
}

export function bannerForUnpaired(u: UnpairedInvoice): ContextBanner {
  return {
    tone: "info",
    title: `${u.supplierName} needs pairing`,
    detail: `Invoice ${u.invoiceNumber} ($${u.amountUsd.toFixed(2)}) is not linked to a quote. Pick ${u.candidatePoRefs.join(" or ")}.`,
  };
}

export function contextualBanner(state: InvoiceMatchDemoState): ContextBanner | null {
  if (state.unpairedFocus && state.unpaired[0]) return bannerForUnpaired(state.unpaired[0]);
  const pair = state.pairs.find((p) => p.id === state.selectedPairId);
  if (pair) return bannerForPair(pair);
  return null;
}

export function paymentsExportBlocked(state: InvoiceMatchDemoState): boolean {
  if (state.erpSimulateTimeout) {
    return exportablePairs(state).length === 0;
  }
  return state.pairs.some((p) => p.paymentHold && p.resolution === "pending");
}