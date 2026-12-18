import type { ExtractedPo, ValidationChip } from "@/lib/types";

export interface PartRow {
  part_number: string;
  list_price: number;
}

export interface CustomerRow {
  name: string;
}

export function validatePurchaseOrder(
  data: ExtractedPo,
  parts: PartRow[],
  customers: CustomerRow[],
): ValidationChip[] {
  const partMap = new Map(
    parts.map((p) => [p.part_number.toUpperCase(), p.list_price]),
  );
  const customerNames = new Set(
    customers.map((c) => c.name.trim().toLowerCase()),
  );

  const chips: ValidationChip[] = [];

  let mathOk = true;
  for (const line of data.lines) {
    const expected = line.quantity * line.unit_price;
    if (Math.abs(expected - line.line_total) > 0.02) mathOk = false;
  }
  const lineSum = data.lines.reduce((s, l) => s + l.line_total, 0);
  const rollup = lineSum + (data.tax ?? 0) + (data.freight ?? 0);
  if (Math.abs(rollup - data.total) > 0.02) mathOk = false;
  chips.push({
    id: "MATH",
    label: "Totals add up",
    status: mathOk ? "pass" : "fail",
    detail: mathOk
      ? "Line math and order total are consistent."
      : "Line totals or rollup do not match the PO total.",
  });

  let partsOk = true;
  let priceOk = true;
  const missing: string[] = [];
  const priceMismatch: string[] = [];
  for (const line of data.lines) {
    const key = line.part_number.toUpperCase();
    const catalog = partMap.get(key);
    if (catalog === undefined) {
      partsOk = false;
      missing.push(line.part_number);
    } else if (Math.abs(catalog - line.unit_price) > 0.02) {
      priceOk = false;
      priceMismatch.push(line.part_number);
    }
  }
  chips.push({
    id: "PART",
    label: "Parts in catalog",
    status: partsOk ? "pass" : "warn",
    detail: partsOk
      ? "Every line item SKU is in the price list."
      : `Unknown SKUs: ${missing.join(", ") || "n/a"}`,
  });
  chips.push({
    id: "PRICE",
    label: "Prices match catalog",
    status: priceOk ? "pass" : "fail",
    detail: priceOk
      ? "Unit prices match list price."
      : `Mismatch on: ${priceMismatch.join(", ") || "n/a"}`,
  });

  const known = customerNames.has(data.customer_name.trim().toLowerCase());
  chips.push({
    id: "CUSTOMER",
    label: known ? "Customer known" : "New customer",
    status: known ? "pass" : "warn",
    detail: known
      ? `Matched "${data.customer_name}".`
      : `"${data.customer_name}" is not in CRM — will create on approve.`,
  });

  const shipOk =
    Boolean(data.requested_ship_date) &&
    !Number.isNaN(Date.parse(data.requested_ship_date));
  chips.push({
    id: "SHIP_DATE",
    label: "Ship date present",
    status: shipOk ? "pass" : "fail",
    detail: shipOk
      ? `Requested ship: ${data.requested_ship_date}`
      : "Add a valid requested ship date before filing.",
  });

  return chips;
}

export function defaultEmailDraft(data: ExtractedPo): string {
  const first = data.buyer_name.split(" ")[0] || data.buyer_name;
  return `Hi ${first},

We received purchase order ${data.po_number} dated ${data.po_date} and entered it into our system.

Requested ship date: ${data.requested_ship_date}
Order total: $${data.total.toFixed(2)}

Thank you for your business.

Oakmere Industrial
`;
}