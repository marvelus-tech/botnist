import {
  buildInitialVendorDemoState,
  computeSummary,
  dateChangeReply,
  followUpForFennimore,
  sampleBatchQueue,
  sortOrders,
} from "@/lib/vendor-demo/fixtures";
import { buildOrderTimeline } from "@/lib/vendor-demo/timeline";
import type { VendorDemoState } from "@/lib/vendor-demo/types";

export type VendorPresenterScenario =
  | "baseline"
  | "inbox-failed"
  | "wrong-po-match"
  | "date-past-job"
  | "partial-quantity"
  | "bounced-email"
  | "erp-timeout"
  | "batch-queue"
  | "supplier-replied-first";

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
  if (scenario === "supplier-replied-first") {
    const orders = base.orders.map((o) => {
      if (o.poNumber !== "PO-45208") return o;
      return {
        ...o,
        followUpDraft: null,
        status: "waiting" as const,
        statusTile: "clock" as const,
        statusPrimary: "Waiting",
        statusSecondary: "Acknowledged, no date",
        draftCancelledNotice: "Ray replied at 10:42 a.m., draft cancelled.",
        reply: {
          id: "reply-ray-ack",
          subject: "Re: PO-45208",
          from: "orders@fennimorefinish.example",
          receivedAt: "2027-01-07T10:42:00-05:00",
          bodyText:
            "Got your PO — scheduling coat line for next week. Will confirm ship date Monday.",
          matchedPoNumber: "PO-45208",
          extracted: {
            promisedDispatchDate: null,
            promisedDeliveryDate: null,
            carrier: null,
            tracking: null,
            quantityConfirmed: null,
            quantityOrdered: 120,
            interpretation: "acknowledgement_only" as const,
          },
          rawAmbiguous: true,
        },
        middleText: "Got your PO — scheduling coat line for next week.",
        timeline: [] as typeof o.timeline,
      };
    });
    const refreshed = orders.map((o) => ({
      ...o,
      timeline: buildOrderTimeline(o),
    }));
    return {
      ...base,
      orders: sortOrders(refreshed),
      selectedOrderId: refreshed.find((o) => o.poNumber === "PO-45208")?.id ?? null,
      summary: computeSummary(refreshed),
    };
  }

  const orders = base.orders.map((o) => ({ ...o }));
  const calder = orders.find((o) => o.poNumber === "PO-45207");
  const tollandPartial = orders.find((o) => o.poNumber === "PO-45209");

  if (scenario === "wrong-po-match" && calder) {
    calder.status = "needs_review";
    calder.statusTile = "alert";
    calder.statusPrimary = "Review";
    calder.statusSecondary = "Wrong PO match";
    calder.reviewIssues = ["wrong_po_match"];
    if (calder.reply) {
      calder.reply = { ...calder.reply, matchedPoNumber: "PO-45299" };
    }
    return {
      ...base,
      orders: orders.map((o) => ({
        ...o,
        timeline: buildOrderTimeline(o),
      })),
      selectedOrderId: calder.id,
      summary: computeSummary(orders),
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
    return {
      ...base,
      orders: orders.map((o) => ({
        ...o,
        timeline: buildOrderTimeline(o),
      })),
      selectedOrderId: calder.id,
    };
  }
  if (scenario === "partial-quantity" && tollandPartial) {
    return {
      ...base,
      orders: orders.map((o) => ({
        ...o,
        timeline: buildOrderTimeline(o),
      })),
      selectedOrderId: tollandPartial.id,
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
      fenn.followUpDraft = {
        ...followUpForFennimore(),
        checks: [
          ...followUpForFennimore().checks,
          {
            id: "EMAIL",
            label: "Recipient",
            status: "fail",
            detail: "Last send bounced to orders@fennimorefinish.example",
          },
        ],
      };
    }
    return {
      ...base,
      orders: orders.map((o) => ({
        ...o,
        timeline: buildOrderTimeline(o),
      })),
      selectedOrderId: fenn?.id ?? base.selectedOrderId,
    };
  }
  if (scenario === "erp-timeout" && calder) {
    calder.erpWriteStatus = "failed";
    calder.status = "needs_review";
    calder.reviewIssues = ["erp_timeout"];
    calder.reply = dateChangeReply("PO-45207");
    return {
      ...base,
      orders: orders.map((o) => ({
        ...o,
        timeline: buildOrderTimeline(o),
      })),
      selectedOrderId: calder.id,
    };
  }
  return base;
}