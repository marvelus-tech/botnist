import type { CarrierDraft, Shipment, ValidationChipLite } from "@/lib/shipping-demo/types";

function weightChip(shipment: Shipment): ValidationChipLite {
  if (shipment.weightLb == null || shipment.weightLb <= 0) {
    return {
      id: "weight",
      label: "Weight",
      status: "fail",
      detail: "Enter weight or pull from ERP packing list.",
      sourceDoc: "packing_list",
    };
  }
  return {
    id: "weight",
    label: "Weight",
    status: "pass",
    detail: `From packing list · ${shipment.weightLb.toLocaleString()} lb total`,
    sourceDoc: "packing_list",
  };
}

function sizeChip(shipment: Shipment): ValidationChipLite {
  return {
    id: "size",
    label: "Size",
    status: "pass",
    detail: `From packing list · ${shipment.palletsLabel}`,
    sourceDoc: "packing_list",
  };
}

function addressChip(shipment: Shipment): ValidationChipLite {
  if (shipment.addressIssue === "bad_zip") {
    return {
      id: "address",
      label: "Address",
      status: "fail",
      detail: "ZIP failed carrier validation.",
      sourceDoc: "sales_order",
    };
  }
  if (shipment.addressIssue === "residential") {
    return {
      id: "address",
      label: "Address",
      status: "warn",
      detail: "Residential delivery · liftgate likely.",
      sourceDoc: "delivery_req",
    };
  }
  return {
    id: "address",
    label: "Address",
    status: "pass",
    detail: `From sales order · ${shipment.shipToLine}`,
    sourceDoc: "sales_order",
  };
}

function shipDateChip(shipment: Shipment): ValidationChipLite {
  return {
    id: "ship_date",
    label: "Ship date",
    status: "pass",
    detail: `From sales order · ${shipment.leavesLabel}`,
    sourceDoc: "sales_order",
  };
}

export function draftCheckChips(shipment: Shipment): ValidationChipLite[] {
  return [sizeChip(shipment), weightChip(shipment), addressChip(shipment), shipDateChip(shipment)];
}

export function refreshDraftChips(shipment: Shipment, drafts: CarrierDraft[]): CarrierDraft[] {
  const chips = draftCheckChips(shipment);
  return drafts.map((d) => ({ ...d, chips }));
}

export function quotesBlocked(shipment: Shipment): boolean {
  return draftCheckChips(shipment).some((c) => c.status === "fail");
}

export function allDraftChipsPass(shipment: Shipment): boolean {
  return !quotesBlocked(shipment);
}