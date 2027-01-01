import { parseShipTo } from "@/lib/ship-to";
import type { ExtractedPo, ValidationChip } from "@/lib/types";

export interface PartRow {
  part_number: string;
  list_price: number;
}

export interface CustomerRow {
  name: string;
}

export interface ValidateOptions {
  duplicateMatches?: { id: string; status: string }[];
}

export function validatePurchaseOrder(
  data: ExtractedPo,
  parts: PartRow[],
  customers: CustomerRow[],
  options: ValidateOptions = {},
): ValidationChip[] {
  const partMap = new Map(
    parts.map((p) => [p.part_number.toUpperCase(), p.list_price]),
  );
  const customerNames = new Set(
    customers.map((c) => c.name.trim().toLowerCase()),
  );

  const chips: ValidationChip[] = [];

  let mathOk = data.lines.length > 0;
  for (const line of data.lines) {
    if (!line.quantity) mathOk = false;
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
    detail: !data.lines.length
      ? "Add at least one line item before approval."
      : mathOk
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

  const shipToText = data.ship_to?.trim() ?? "";
  const shipParsed = parseShipTo(shipToText);
  const shipToOk = Boolean(shipToText) && Boolean(shipParsed.zip);
  chips.push({
    id: "SHIP_TO",
    label: "Ship-to address",
    status: shipToOk ? "pass" : "fail",
    detail: !shipToText
      ? "Ship-to address is missing. Add one or pick a saved customer address before approval."
      : shipToOk
        ? data.ship_to.trim()
        : "Ship-to needs a ZIP code (e.g. Portland, OR 97201).",
  });

  const dupes = options.duplicateMatches ?? [];
  const openDupes = dupes.filter((d) => d.status !== "failed");
  chips.push({
    id: "DUPLICATE",
    label: "Duplicate PO check",
    status: openDupes.length ? "fail" : "pass",
    detail: openDupes.length
      ? `PO ${data.po_number} already exists (order ${openDupes[0].id.slice(0, 8)}). Discard this copy or mark as a revision.`
      : "No matching PO number in the queue.",
  });

  const lowConfidenceLines = data.lines.filter(
    (l) =>
      l.read_confidence != null &&
      l.read_confidence < 0.75 &&
      (l.part_alternatives?.length ?? 0) > 1,
  );
  const uncertainIdx = lowConfidenceLines.length
    ? data.lines.indexOf(lowConfidenceLines[0])
    : -1;
  const altLabels =
    uncertainIdx >= 0
      ? (lowConfidenceLines[0].part_alternatives ?? [])
          .map((a) => a.part_number)
          .join(" or ")
      : "";
  chips.push({
    id: "CONFIDENCE",
    label: "Part numbers clear",
    status: lowConfidenceLines.length ? "warn" : "pass",
    detail: lowConfidenceLines.length
      ? `Line ${uncertainIdx + 1} part number is unclear${altLabels ? `: ${altLabels}` : ""}. Pick a catalog match.`
      : "All line part numbers are above the confidence threshold.",
  });

  return chips;
}

const BLOCKING_CHIP_IDS = new Set(["MATH", "PRICE", "SHIP_DATE", "SHIP_TO", "DUPLICATE"]);

export function approvalBlocked(chips: ValidationChip[]): boolean {
  return chips.some((c) => {
    if (c.status === "fail" && BLOCKING_CHIP_IDS.has(c.id)) return true;
    if (c.id === "CONFIDENCE" && c.status === "warn") return true;
    return false;
  });
}

export function humanReviewRequired(chips: ValidationChip[]): boolean {
  return chips.some((c) => c.status === "fail" || c.status === "warn");
}

export { defaultEmailDraft } from "@/lib/email-drafts";