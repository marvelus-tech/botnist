import type { ExtractedPo } from "@/lib/types";

export function normalizeCustomerName(name: string): string {
  return name.trim().toLowerCase();
}

export function customerNameFromStoredPo(
  extracted_json: unknown,
  approved_json?: unknown,
): string {
  const ex = (approved_json ?? extracted_json) as ExtractedPo | null;
  return ex?.customer_name?.trim() ?? "";
}

export function poNumbersMatch(
  poNumber: string | null | undefined,
  target: string,
): boolean {
  if (!poNumber?.trim() || !target.trim()) return false;
  return poNumber.trim() === target.trim();
}

export type PoCustomerRow = {
  id: string;
  status: string;
  po_number?: string | null;
  extracted_json?: unknown;
  approved_json?: unknown;
};

/** Rows that collide on PO number and customer name. */
export function filterDuplicatePoMatches(
  rows: PoCustomerRow[] | null | undefined,
  poNumber: string,
  customerName: string,
): PoCustomerRow[] {
  const cust = normalizeCustomerName(customerName);
  return (rows ?? []).filter((row) => {
    if (!poNumbersMatch(row.po_number ?? poNumber, poNumber)) return false;
    const rowCustomer = customerNameFromStoredPo(
      row.extracted_json,
      row.approved_json,
    );
    if (!rowCustomer) return false;
    return normalizeCustomerName(rowCustomer) === cust;
  });
}