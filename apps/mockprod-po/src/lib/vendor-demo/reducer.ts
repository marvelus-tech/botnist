import {
  computeSummary,
  followUpForFennimore,
  sortOrders,
} from "@/lib/vendor-demo/fixtures";
import type { VendorDemoState, VendorOrder } from "@/lib/vendor-demo/types";

export function selectOrder(state: VendorDemoState, orderId: string): VendorDemoState {
  return { ...state, selectedOrderId: orderId };
}

export function approveFollowUp(state: VendorDemoState): VendorDemoState {
  const order = state.orders.find((o) => o.id === state.selectedOrderId);
  if (!order?.followUpDraft) return state;
  const blocked = order.followUpDraft.checks.some((c) => c.status === "fail");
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
  const undo = new Date(Date.now() + 8000).toISOString();
  return {
    ...state,
    orders: sortOrders(orders),
    summary: computeSummary(orders),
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
  const orders = state.orders.map((o) =>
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
  );
  return {
    ...state,
    orders: sortOrders(orders),
    summary: computeSummary(orders),
    undoFollowUpUntil: null,
  };
}

export function dismissUndo(state: VendorDemoState): VendorDemoState {
  return { ...state, undoFollowUpUntil: null };
}

export function supplierRepliedFirst(state: VendorDemoState): VendorDemoState {
  const order = state.orders.find((o) => o.status === "quiet");
  if (!order) return state;
  const orders = state.orders.map((o) =>
    o.id === order.id
      ? { ...o, followUpDraft: null, status: "waiting" as const }
      : o,
  );
  return { ...state, orders, summary: computeSummary(orders) };
}

export function retryErp(state: VendorDemoState, orderId: string): VendorDemoState {
  const orders = state.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          erpWriteStatus: "synced" as const,
          reviewIssues: o.reviewIssues.filter((x) => x !== "erp_timeout"),
          erpConfirmedShipDate:
            o.reply?.extracted.promisedDispatchDate ?? o.erpConfirmedShipDate,
        }
      : o,
  );
  return { ...state, orders };
}

export function resolveReviewIssue(
  state: VendorDemoState,
  orderId: string,
  fix: "rematch" | "accept" | "fix-email",
): VendorDemoState {
  const orders = state.orders.map((o) => {
    if (o.id !== orderId) return o;
    if (fix === "rematch" && o.reply) {
      return {
        ...o,
        status: "waiting" as const,
        reviewIssues: [] as VendorOrder["reviewIssues"],
        reply: { ...o.reply, matchedPoNumber: o.poNumber },
      };
    }
    if (fix === "accept") {
      return {
        ...o,
        status: "confirmed" as const,
        reviewIssues: [],
        erpWriteStatus: "synced" as const,
      };
    }
    if (fix === "fix-email") {
      return {
        ...o,
        status: "quiet" as const,
        reviewIssues: [],
      };
    }
    return o;
  });
  return {
    ...state,
    orders: sortOrders(orders),
    summary: computeSummary(orders),
  };
}