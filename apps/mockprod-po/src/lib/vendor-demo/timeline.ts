import { vendorById } from "@/lib/vendor-demo/vendors";
import type { VendorOrder, VendorTimelineEvent } from "@/lib/vendor-demo/types";

export function buildOrderTimeline(order: VendorOrder): VendorTimelineEvent[] {
  const v = vendorById(order.vendorId);
  const events: VendorTimelineEvent[] = [
    {
      id: `${order.id}-created`,
      at: `${order.sentDate}T08:00:00-05:00`,
      kind: "po_created",
      title: "Supplier PO drafted",
      detail: `${order.poNumber} · ${order.outboundPo.lines.length} lines · need-by ${order.outboundPo.needByDate}`,
    },
    {
      id: `${order.id}-sent`,
      at: `${order.sentDate}T09:15:00-05:00`,
      kind: "order_sent",
      title: "Order email sent",
      detail: `To ${v.contactEmail} · ${order.orderEmail.attachmentName} attached`,
    },
  ];

  if (order.reply) {
    events.push({
      id: `${order.id}-reply`,
      at: order.reply.receivedAt,
      kind: "reply_received",
      title: "Supplier reply",
      detail: order.reply.subject,
    });
  }

  if (order.followUpDraft) {
    events.push({
      id: `${order.id}-draft`,
      at: `${order.sentDate}T16:00:00-05:00`,
      kind: "follow_up_drafted",
      title: "Follow-up drafted (unsent)",
      detail: order.followUpDraft.subject,
    });
  }

  if (order.followedUpAt) {
    events.push({
      id: `${order.id}-sent-fu`,
      at: order.followedUpAt,
      kind: "follow_up_sent",
      title: "Follow-up sent",
      detail: order.orderEmailSubject.replace("PO", "Following up: PO"),
    });
  }

  if (order.erpWriteStatus === "synced" && order.erpLastWriteAt) {
    events.push({
      id: `${order.id}-erp`,
      at: order.erpLastWriteAt,
      kind: "erp_write",
      title: "ERP purchase order updated",
      detail:
        order.erpWriteDetail ??
        `Confirmed ship ${order.erpConfirmedShipDate ?? "—"} · Global Shop`,
    });
  }

  if (order.erpWriteStatus === "failed") {
    events.push({
      id: `${order.id}-erp-fail`,
      at: `${order.sentDate}T17:30:00-05:00`,
      kind: "erp_write",
      title: "ERP write timed out",
      detail: "Retry required — PO not updated in Global Shop",
    });
  }

  return events.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );
}