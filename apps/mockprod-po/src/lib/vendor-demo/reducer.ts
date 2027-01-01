import {
  computeSummary,
  followUpForFennimore,
  sortOrders,
} from "@/lib/vendor-demo/fixtures";
import { OAKMERE_COLLEAGUE, OAKMERE_OPERATOR } from "@/lib/vendor-demo/operators";
import { VENDOR_DEMO_ERP_WRITE_AT } from "@/lib/vendor-demo/dates";
import { buildOrderTimeline } from "@/lib/vendor-demo/timeline";
import type { BatchPoDraft, VendorDemoState, VendorOrder } from "@/lib/vendor-demo/types";
import { batchReadyCount } from "@/lib/vendor-demo/batch-queue";

function refreshTimelines(orders: VendorOrder[]): VendorOrder[] {
  return orders.map((o) => ({ ...o, timeline: buildOrderTimeline(o) }));
}

export function selectOrder(state: VendorDemoState, orderId: string): VendorDemoState {
  return { ...state, selectedOrderId: orderId };
}

export function reassignOrderToDana(state: VendorDemoState, orderId: string): VendorDemoState {
  const orders = state.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          assignedToName: OAKMERE_OPERATOR.name,
          assignedToEmail: OAKMERE_OPERATOR.email,
          reassignedToDana: true,
        }
      : o,
  );
  return { ...state, orders };
}

export function undoReassignToDana(state: VendorDemoState, orderId: string): VendorDemoState {
  const orders = state.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          assignedToName: OAKMERE_COLLEAGUE.name,
          assignedToEmail: OAKMERE_COLLEAGUE.email,
          reassignedToDana: false,
        }
      : o,
  );
  return { ...state, orders };
}

export function approveFollowUp(state: VendorDemoState): VendorDemoState {
  const order = state.orders.find((o) => o.id === state.selectedOrderId);
  if (!order?.followUpDraft) return state;
  const blocked =
    order.followUpDraft.checks.some((c) => c.status === "fail") ||
    order.reviewIssues.length > 0;
  if (blocked) return state;
  const now = new Date().toISOString();
  const orders = state.orders.map((o) =>
    o.id === order.id
      ? {
          ...o,
          status: "followed_up" as const,
          statusTile: "clock" as const,
          statusPrimary: "Followed up",
          statusSecondary: new Date(now).toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
          }),
          followUpDraft: null,
          followedUpAt: now,
          quietDays: 0,
        }
      : o,
  );
  const sorted = refreshTimelines(sortOrders(orders));
  const undo = new Date(Date.now() + 8000).toISOString();
  return {
    ...state,
    orders: sorted,
    summary: computeSummary(sorted),
    undoFollowUpUntil: undo,
  };
}

export function undoFollowUp(state: VendorDemoState): VendorDemoState {
  if (!state.undoFollowUpUntil) return state;
  if (new Date() > new Date(state.undoFollowUpUntil)) return state;
  const order = state.orders.find(
    (o) => o.followedUpAt && o.poNumber === "PO-45208",
  );
  if (!order) return state;
  const orders = refreshTimelines(
    sortOrders(
      state.orders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: "quiet" as const,
              statusTile: "alert" as const,
              statusPrimary: "Quiet 3 days",
              statusSecondary: "No answer",
              followedUpAt: null,
              followUpDraft: followUpForFennimore(),
            }
          : o,
      ),
    ),
  );
  return {
    ...state,
    orders,
    summary: computeSummary(orders),
    undoFollowUpUntil: null,
  };
}

export function dismissUndo(state: VendorDemoState): VendorDemoState {
  return { ...state, undoFollowUpUntil: null };
}

export function supplierRepliedCancelDraft(state: VendorDemoState): VendorDemoState {
  const order = state.orders.find((o) => o.poNumber === "PO-45208");
  if (!order?.followUpDraft) return state;
  const orders = refreshTimelines(
    sortOrders(
      state.orders.map((o) =>
        o.id === order.id
          ? {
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
                bodyText: "Got your PO — scheduling coat line for next week. Will confirm ship date Monday.",
                matchedPoNumber: "PO-45208",
                extracted: {
                  promisedDispatchDate: null,
                  promisedDeliveryDate: null,
                  carrier: null,
                  tracking: null,
                  quantityConfirmed: null,
                  quantityOrdered: 120,
                  interpretation: "acknowledgement_only",
                },
                rawAmbiguous: true,
              },
              middleText:
                "Got your PO — scheduling coat line for next week.",
            }
          : o,
      ),
    ),
  );
  return { ...state, orders, summary: computeSummary(orders) };
}

export function retryErp(state: VendorDemoState, orderId: string): VendorDemoState {
  const orders = refreshTimelines(
    state.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            erpWriteStatus: "synced" as const,
            reviewIssues: o.reviewIssues.filter((x) => x !== "erp_timeout"),
            erpConfirmedShipDate:
              o.reply?.extracted.promisedDispatchDate ?? o.erpConfirmedShipDate,
            erpLastWriteAt: VENDOR_DEMO_ERP_WRITE_AT,
            erpWriteDetail: o.erpWriteDetail,
          }
        : o,
    ),
  );
  return { ...state, orders };
}

export function resolveReviewIssue(
  state: VendorDemoState,
  orderId: string,
  fix: "rematch" | "accept" | "accept-partial" | "hold-full" | "fix-email",
): VendorDemoState {
  const orders = refreshTimelines(
    sortOrders(
      state.orders.map((o) => {
        if (o.id !== orderId) return o;
        if (fix === "rematch" && o.reply) {
          return {
            ...o,
            status: "waiting" as const,
            statusTile: "clock" as const,
            statusPrimary: "Waiting",
            statusSecondary: "Acknowledged, no date",
            reviewIssues: [] as VendorOrder["reviewIssues"],
            reply: { ...o.reply, matchedPoNumber: o.poNumber },
          };
        }
        if (fix === "accept" || fix === "accept-partial") {
          const partial = o.reviewIssues.includes("partial_quantity");
          const dispatch = o.reply?.extracted.promisedDispatchDate ?? "2027-01-09";
          const balanceDue = o.reply?.extracted.promisedDeliveryDate ?? "2027-01-19";
          const qty = o.reply?.extracted.quantityConfirmed ?? 400;
          const ordered = o.reply?.extracted.quantityOrdered ?? 500;
          return {
            ...o,
            status: "confirmed" as const,
            statusTile: "check" as const,
            statusPrimary: "Confirmed",
            statusSecondary: partial
              ? "400 now · balance Jan 19"
              : "Date accepted",
            reviewIssues: [],
            erpWriteStatus: "synced" as const,
            erpConfirmedShipDate: dispatch,
            erpLastWriteAt: VENDOR_DEMO_ERP_WRITE_AT,
            erpWriteDetail: partial
              ? `PO_SHIP_DATE ${dispatch} (${qty}) · balance ${ordered - qty} due ${balanceDue}`
              : null,
          };
        }
        if (fix === "hold-full") {
          return {
            ...o,
            status: "waiting" as const,
            statusTile: "clock" as const,
            statusPrimary: "Waiting",
            statusSecondary: "Holding for full qty",
            reviewIssues: [],
            middleText: "Holding for full 500 — no partial release accepted.",
          };
        }
        if (fix === "fix-email") {
          return {
            ...o,
            status: "quiet" as const,
            statusTile: "alert" as const,
            statusPrimary: "Quiet 3 days",
            statusSecondary: "No answer",
            reviewIssues: [],
            followUpDraft: followUpForFennimore(),
          };
        }
        return o;
      }),
    ),
  );
  return {
    ...state,
    orders,
    summary: computeSummary(orders),
  };
}

export function approveBatchRow(state: VendorDemoState, rowId: string): VendorDemoState {
  if (!state.batchQueue) return state;
  const queue = state.batchQueue.map((b) =>
    b.id === rowId
      ? {
          ...b,
          checksPass: true,
          attachmentOk: true,
          approved: true,
          exceptionReason: undefined,
        }
      : b,
  );
  return { ...state, batchQueue: queue };
}

export function approveBatchClean(state: VendorDemoState): VendorDemoState {
  if (!state.batchQueue) return state;
  const queue = state.batchQueue.map((b) =>
    b.checksPass ? { ...b, approved: true } : b,
  );
  const remaining = queue.filter((b) => !b.approved);
  return { ...state, batchQueue: remaining.length ? remaining : null };
}

export function batchBulkApprovePreviewCount(state: VendorDemoState): number {
  if (!state.batchQueue) return 0;
  return batchReadyCount(state.batchQueue);
}

export function markBatchApproved(state: VendorDemoState, ids: string[]): VendorDemoState {
  if (!state.batchQueue) return state;
  const set = new Set(ids);
  const queue = state.batchQueue.map((b) =>
    set.has(b.id) ? { ...b, approved: true } : b,
  );
  return { ...state, batchQueue: queue };
}