import { erpOrderTotal } from "@/lib/po-totals";
import type { ExtractedPo } from "@/lib/types";

export type IntegrationWriteState =
  | "preview"
  | "posting"
  | "posted"
  | "erp-failed"
  | "blocked";

export interface ErpSalesOrderPreview {
  system: string;
  orderNumber: string;
  customer: string;
  shipTo: string;
  terms: string;
  requestedShip: string;
  currency: string;
  lines: {
    line: number;
    part: string;
    qty: number;
    unitPrice: number;
    extended: number;
  }[];
  orderTotal: number;
  statusLabel: string;
}

export interface CrmUpdatePreview {
  system: string;
  account: string;
  contact: string;
  email: string;
  lastActivity: string;
  statusLabel: string;
}

export function buildErpPreview(
  data: ExtractedPo,
  state: IntegrationWriteState,
): ErpSalesOrderPreview {
  const statusLabel =
    state === "preview"
      ? "Draft — posts when you approve"
      : state === "posting"
        ? "Writing to ERP…"
        : state === "posted"
          ? "Posted to ERP"
          : state === "erp-failed"
            ? "Not saved — ERP timeout (retry available)"
            : "Blocked until checks pass";

  return {
    system: "Global Shop Solutions (simulated)",
    orderNumber: `SO-${data.po_number}`,
    customer: data.customer_name,
    shipTo: data.ship_to || "—",
    terms: data.payment_terms ?? "Net 30",
    requestedShip: data.requested_ship_date || "—",
    currency: "USD",
    lines: data.lines.map((l, i) => ({
      line: i + 1,
      part: l.part_number,
      qty: l.quantity,
      unitPrice: l.unit_price,
      extended: l.line_total,
    })),
    orderTotal: erpOrderTotal(data),
    statusLabel,
  };
}

export function buildCrmPreview(
  data: ExtractedPo,
  state: IntegrationWriteState,
): CrmUpdatePreview {
  const statusLabel =
    state === "preview"
      ? "Updates on approve"
      : state === "posting"
        ? "Syncing contact…"
        : state === "posted"
          ? "Contact and activity saved"
          : state === "erp-failed"
            ? "CRM saved — ERP still pending"
            : "Waiting for approval";

  return {
    system: "HubSpot-style CRM (simulated)",
    account: data.customer_name,
    contact: data.buyer_name,
    email: data.buyer_email,
    lastActivity: `Customer PO ${data.po_number} approved for entry`,
    statusLabel,
  };
}