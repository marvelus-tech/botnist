import {
  buildInitialVendorDemoState,
  computeSummary,
  dateChangeReply,
  partialQtyReply,
  sampleBatchQueue,
  sortOrders,
} from "@/lib/vendor-demo/fixtures";
import { vendorById } from "@/lib/vendor-demo/vendors";
import { businessDaysBetween } from "@/lib/vendor-demo/dates";
import type { VendorDemoState, VendorOrder } from "@/lib/vendor-demo/types";

export type VendorPresenterScenario =
  | "baseline"
  | "inbox-failed"
  | "wrong-po-match"
  | "date-past-job"
  | "partial-quantity"
  | "bounced-email"
  | "erp-timeout"
  | "batch-queue";

export function applyVendorScenario(
  scenario: VendorPresenterScenario,
): VendorDemoState {
  const base = buildInitialVendorDemoState();
  if (scenario === "baseline") return base;
  if (scenario === "inbox-failed") {
    return { ...base, inboxConnection: "failed" };
  }
  if (scenario === "batch-queue") {
    return { ...base, batchQueue: sampleBatchQueue() };
  }

  const orders = base.orders.map((o) => ({ ...o }));
  const calder = orders.find((o) => o.poNumber === "PO-45207");
  if (scenario === "wrong-po-match" && calder) {
    calder.status = "needs_review";
    calder.statusTile = "alert";
    calder.statusPrimary = "Review";
    calder.statusSecondary = "Wrong PO match";
    calder.reviewIssues = ["wrong_po_match"];
    if (calder.reply) {
      calder.reply = {
        ...calder.reply,
        matchedPoNumber: "PO-45299",
      };
    }
    return {
      ...base,
      orders,
      selectedOrderId: calder.id,
      summary: { ...base.summary, waiting: 0, overdue: 1 },
    };
  }
  if (scenario === "date-past-job" && calder) {
    calder.status = "needs_review";
    calder.statusTile = "alert";
    calder.statusPrimary = "Review";
    calder.statusSecondary = "Date slip";
    calder.reviewIssues = ["date_past_job"];
    calder.reply = dateChangeReply("PO-45207");
    calder.middleText = calder.reply.bodyText.slice(0, 80);
    return { ...base, orders, selectedOrderId: calder.id };
  }
  if (scenario === "partial-quantity") {
    const t = vendorById("tolland");
    const tolland: VendorOrder = {
      id: "vo-tolland-45209",
      vendorId: t.id,
      poNumber: "PO-45209",
      category: t.category,
      sentDate: "2026-01-05",
      status: "needs_review",
      statusTile: "alert",
      middleText: "Partial ship: 800 of 1,000 bolts",
      statusPrimary: "Review",
      statusSecondary: "Partial qty",
      quietDays: businessDaysBetween("2026-01-05"),
      job: orders[0]!.job,
      orderEmailSubject: "PO-45209 — bolt kit",
      orderEmailPreview: "Attached PO-45209…",
      confirmationSnippet: null,
      reply: partialQtyReply("PO-45209"),
      followUpDraft: null,
      followedUpAt: null,
      assignedToEmail: "alex@oakmere.example",
      erpWriteStatus: "idle",
      erpConfirmedShipDate: null,
      reviewIssues: ["partial_quantity"],
    };
    const nextOrders = sortOrders([tolland, ...orders]);
    return {
      ...base,
      orders: nextOrders,
      selectedOrderId: tolland.id,
      summary: computeSummary(nextOrders),
    };
  }
  if (scenario === "bounced-email") {
    const fenn = orders.find((o) => o.poNumber === "PO-45208");
    if (fenn) {
      fenn.status = "bounced";
      fenn.statusTile = "alert";
      fenn.statusPrimary = "Bounced";
      fenn.statusSecondary = "Fix address";
      fenn.reviewIssues = ["bounced_email"];
      fenn.followUpDraft = null;
    }
    return { ...base, orders, selectedOrderId: fenn?.id ?? base.selectedOrderId };
  }
  if (scenario === "erp-timeout" && calder) {
    calder.erpWriteStatus = "failed";
    calder.status = "needs_review";
    calder.reviewIssues = ["erp_timeout"];
    return { ...base, orders, selectedOrderId: calder.id };
  }
  return base;
}